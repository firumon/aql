/**
 * Prepares the Supplier Quotations Index from RFQs, RFQSuppliers, RFQItems and supplier quotes and lines.
 * Reads Status, Progress, ValidUntilDate, RFQ and item codes, SKU, UOM, Quantity, Rate and Currency.
 * Uses SKUs, Products and Suppliers for names, and Currencies for base-currency prices.
 * asOf: local day for expiry.
 * received: active received quote count.
 * pendingSupplierReplies: suppliers still due to answer on running RFQs.
 * unquotedItems: count of RFQ lines with no quote yet.
 * shortQuantityItems: count of RFQ lines where every quote is short.
 * nearlyExpiring: count of in-flight direct quotes and quotes on running RFQs ending within seven days.
 * expiredWithoutDecision: count of expired received direct quotes and quotes on running RFQs.
 * expiredWithoutPO: count of all expired in-flight quotes.
 * nearlyExpiringRows: source rows for the ExpiringSoon tab.
 * expiredWithoutDecisionRows: source rows for the ExpiredWithoutDecision tab.
 * workflowCounts: quote counts by the Index pipeline states.
 * rfqProgress: reply counts for each running RFQ.
 * runningItems: request totals and quote counts by SKU, with displayBestPrice and displayBestQuoter.
 * unquotedItemRows: running RFQ lines with no quote yet.
 * shortQuantityItemRows: running RFQ lines with only short quotes, with displayShortQtyRatio.
 */
import { computed, onScopeDispose, ref } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { decorateRow } from 'src/utils/appHelpers'
import { addDays, startOfDay } from 'src/utils/dateHelpers'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import { useRFQResource } from 'src/_resource/Operation/RFQs/composables/useRFQResource'
import { SENT, SUPPLIER_RESPONDED, SUPPLIER_SENT, useRFQProgress } from 'src/_resource/Operation/RFQs/composables/useRFQProgress'
import { useSupplierQuotationResource } from '../composables/useSupplierQuotationResource'
import {
  CANCELLED, RECEIVED, REJECTED, SELECTED, VERIFIED, IN_FLIGHT_STATES, isExpired, isNearlyExpiring, progressOf
} from '../composables/useSupplierQuotationProgress'
import { normalizeNumber } from '../composables/useSupplierQuotationTotals'

export function useSupplierQuotationPulse () {
  const record = useRecord()
  return record.remember('useSupplierQuotationPulse', () => {
    const { activeQuotations, quotationItemsOf } = useSupplierQuotationResource()
    const { baseCurrency, defaultCurrencyCode, convertCurrency, _C } = useCurrencyResource()
    const { getSupplier } = useSupplierResource()
    const rfq = useRFQResource()
    const rfqState = useRFQProgress()
    const { allowed } = useResourceConfig('RFQs')
    const sentRFQs = computed(() => allowed('read') ? record.enriched('RFQs').filter(row =>
      rfqState.isActiveRow(row) && row.Status === 'Active' && rfqState.progressOf(row) === SENT) : [])
    const day = ref(startOfDay(new Date()))

    if (typeof window !== 'undefined') {
      let timer
      const schedule = () => {
        const nextDay = addDays(day.value, 1)
        timer = window.setTimeout(() => {
          day.value = startOfDay(new Date())
          schedule()
        }, Math.max(0, nextDay.getTime() - Date.now()))
      }
      schedule()
      onScopeDispose(() => window.clearTimeout(timer))
    }

    return computed(() => {
      const asOf = day.value
      const baseCode = baseCurrency.value?.code || defaultCurrencyCode.value
      const sentCodes = new Set(sentRFQs.value.map(row => row.Code))
      const itemStats = new Map()
      let pendingSupplierReplies = 0
      const rfqProgress = sentRFQs.value.map(row => {
        let responded = 0
        let pending = 0
        for (const supplier of rfq.suppliersOf(row.Code)) {
          if (supplier.Status !== 'Active') continue
          if (supplier.Progress === SUPPLIER_RESPONDED) responded++
          if (supplier.Progress === SUPPLIER_SENT) pending++
        }
        for (const line of rfq.linesOf(row.Code)) {
          if (line.Status !== 'Active') continue
          itemStats.set(line.code, { line, quoteCount: 0, maxQuotedQty: -Infinity, bestPriceQuoter: null })
        }
        pendingSupplierReplies += pending
        return { label: row.Code, responded, pending }
      })

      let received = 0
      let expiredWithoutPO = 0
      const nearlyExpiringRows = []
      const expiredWithoutDecisionRows = []
      const workflowCounts = { [RECEIVED]: 0, [VERIFIED]: 0, [SELECTED]: 0, [REJECTED]: 0 }

      for (const row of activeQuotations.value) {
        if (row.Status !== 'Active') continue
        const state = progressOf(row)
        if (state in workflowCounts) workflowCounts[state]++
        if (state === RECEIVED) received++
        if (state === CANCELLED || state === REJECTED) continue
        const isRunning = sentCodes.has(row.RFQCode)
        const trackExpiry = isRunning || !row.RFQCode
        if (IN_FLIGHT_STATES.includes(state)) {
          if (isExpired(row)) {
            expiredWithoutPO++
            if (trackExpiry && state === RECEIVED) expiredWithoutDecisionRows.push(row)
          } else if (trackExpiry && isNearlyExpiring(row, 7)) nearlyExpiringRows.push(row)
        }
        if (!isRunning) continue
        for (const item of quotationItemsOf(row.Code)) {
          const stats = itemStats.get(item.RFQItemCode)
          if (!stats || stats.line.RFQCode !== row.RFQCode || stats.line.sku !== item.SKU) continue
          const quantity = normalizeNumber(item.Quantity)
          stats.quoteCount++
          stats.maxQuotedQty = Math.max(stats.maxQuotedQty, quantity)
          if (quantity < stats.line.quantity || !String(item.Rate ?? '').trim()) continue
          const rate = Number(item.Rate)
          if (!Number.isFinite(rate) || rate < 0) continue
          const baseRate = convertCurrency(rate, row.Currency, baseCode)
          if (!Number.isFinite(baseRate) || (stats.bestPriceQuoter && baseRate >= stats.bestPriceQuoter.rate)) continue
          stats.bestPriceQuoter = { supplierCode: row.SupplierCode, rate: baseRate }
        }
      }

      const unquotedItemRows = []
      const shortQuantityItemRows = []
      const itemsBySku = new Map()
      for (const { line, quoteCount, maxQuotedQty, bestPriceQuoter } of itemStats.values()) {
        const { sku: SKU, uom: UOM, quantity, RFQCode } = line
        const productName = line.skuRecord?.productName || line.$sku?.$product?.Name || SKU
        const displayItemName = productName === SKU ? SKU : `${productName} · ${SKU}`
        const displayQuoteCount = `${quoteCount} ${quoteCount === 1 ? 'quote' : 'quotes'}`
        const details = { UOM, productName, displayItemName, displayRequestedQty: `${quantity} ${UOM}`.trim() }
        const hasFullQuantity = quoteCount > 0 && maxQuotedQty >= quantity
        if (!quoteCount) unquotedItemRows.push(decorateRow(line, details))
        else if (!hasFullQuantity) {
          shortQuantityItemRows.push(decorateRow(line, {
            ...details, maxQuotedQty, quoteCount, displayQuoteCount, displayMaxQuotedQty: `${maxQuotedQty} ${UOM}`.trim(),
            displayShortQtyRatio: `${maxQuotedQty} / ${quantity} ${UOM}`.trim()
          }))
        }
        if (!itemsBySku.has(SKU)) {
          itemsBySku.set(SKU, {
            SKU, UOM, productName, displayItemName, totalRequestedQty: 0, quoteCount: 0, rfqCodes: new Set(),
            hasFullQuantity: false, bestPriceQuoter: null
          })
        }
        const group = itemsBySku.get(SKU)
        group.totalRequestedQty += quantity
        group.quoteCount += quoteCount
        group.rfqCodes.add(RFQCode)
        group.hasFullQuantity ||= hasFullQuantity
        if (bestPriceQuoter && (!group.bestPriceQuoter || bestPriceQuoter.rate < group.bestPriceQuoter.rate)) {
          group.bestPriceQuoter = bestPriceQuoter
        }
      }

      const runningItems = Array.from(itemsBySku.values(), ({ rfqCodes, hasFullQuantity, bestPriceQuoter, ...item }) => {
        let best = null
        if (bestPriceQuoter) {
          const { supplierCode, rate } = bestPriceQuoter
          const supplierName = getSupplier(supplierCode)?.Name || supplierCode
          best = { supplierCode, supplierName, rate, currency: baseCode, formattedRate: _C(rate, true, baseCode, baseCode) }
        }
        const priceFallback = hasFullQuantity ? 'Rate unavailable' : item.quoteCount ? 'Qty not fulfilled' : 'Not quoted'
        return {
          ...item, Code: item.SKU, rfqCount: rfqCodes.size, bestPriceQuoter: best,
          displayRequestedQty: `${item.totalRequestedQty} ${item.UOM}`.trim(),
          displayQuoteCount: `${item.quoteCount} ${item.quoteCount === 1 ? 'quote' : 'quotes'}`,
          displayBestPrice: best ? best.formattedRate : priceFallback,
          displayBestQuoter: best ? best.supplierName : ''
        }
      })
      return {
        asOf, received, pendingSupplierReplies, expiredWithoutPO, workflowCounts, rfqProgress,
        nearlyExpiring: nearlyExpiringRows.length, expiredWithoutDecision: expiredWithoutDecisionRows.length,
        nearlyExpiringRows, expiredWithoutDecisionRows,
        unquotedItems: unquotedItemRows.length, shortQuantityItems: shortQuantityItemRows.length,
        runningItems, unquotedItemRows, shortQuantityItemRows
      }
    })
  })
}
