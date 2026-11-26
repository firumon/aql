/**
 * Prepares the Purchase Orders index totals and alert rows.
 * Reads PurchaseOrders Status, Progress, ExpectedDeliveryDate, Currency and TotalAmount.
 * Reads active PurchaseOrderItems, their source codes and quantities, and the linked quote rows.
 * Reads SupplierQuotations Status and Progress, and SupplierQuotationItems Code, Quantity, UOM and Avoided.
 * quotationCoverage.readyToOrder: selected quotes with an accepted item.
 * quotationCoverage.unorderedItems: number of accepted quote lines missing from open orders.
 * quotationCoverage.unorderedItemRows: those quote lines with their supplier.
 * quotationCoverage.qtyDiscrepancy: number of open order lines with a different quoted quantity.
 * quotationCoverage.qtyDiscrepancyRows: those order lines with quoted and ordered amounts.
 * deliveryWatch.dueIn7Days: number of open orders due within seven days, including overdue orders.
 * deliveryWatch.dueIn7DaysRows: those orders.
 * deliveryWatch.openOrderValue: open order total in the base currency.
 * deliveryWatch.displayOpenOrderValue: formatted open order total in the base currency.
 * orderPipeline: counts keyed by the six open progress states.
 * No controls. Quotation alerts and counts are empty without quotation read access.
 */
import { computed } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { decorateRow } from 'src/utils/appHelpers'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import {
  RESOURCE_NAME as QUOTATIONS, ITEMS_RESOURCE as QUOTATION_ITEMS, useSupplierQuotationResource
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationResource'
import {
  PO_GENERATED, isActiveRow as isQuoteActive, isPoEligible, progressOf as quoteProgress
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationProgress'
import { usePurchaseOrderResource } from '../composables/usePurchaseOrderResource'
import { OPEN_STATES, isDueWithin, parseCodes, progressOf } from '../composables/usePurchaseOrderProgress'
import { isAcceptedQuotationItem, sourceCodesOf } from '../composables/usePurchaseOrderPayload'
import { normalizeNumber } from '../composables/usePurchaseOrderTotals'

function quotationCoverageOf (orders, itemsOfOrder, quotations, records, canReadQuotes) {
  const unorderedItemRows = []
  const qtyDiscrepancyRows = []
  let readyToOrder = 0
  if (canReadQuotes) {
    const usedCodes = new Set()
    const linkedQuotes = new Set()
    for (const order of orders) {
      for (const code of parseCodes(order.SupplierQuotationCodes || order.SupplierQuotationCode)) linkedQuotes.add(code)
      for (const item of itemsOfOrder(order.Code)) {
        const codes = sourceCodesOf(item)
        const quoted = codes.map(code => records.recordBy(QUOTATION_ITEMS, 'Code', code))
        for (const code of codes) usedCodes.add(code)
        if (!quoted.length || quoted.some(row => !row)) continue
        const OrderedQty = normalizeNumber(item.Quantity)
        const QuotedQty = quoted.reduce((sum, row) => sum + normalizeNumber(row.Quantity), 0)
        if (OrderedQty !== QuotedQty) {
          qtyDiscrepancyRows.push(decorateRow(item, { OrderedQty, QuotedQty, $supplier: order.$supplier }))
        }
      }
    }
    for (const quote of quotations.activeQuotations.value) {
      const selected = isPoEligible(quote)
      const fromOpenOrder = linkedQuotes.has(quote.Code) && isQuoteActive(quote) && quoteProgress(quote) === PO_GENERATED
      if (!selected && !fromOpenOrder) continue
      const accepted = quotations.quotationItemsOf(quote.Code).filter(isAcceptedQuotationItem)
      if (selected && accepted.length) readyToOrder++
      for (const item of accepted) {
        if (usedCodes.has(item.Code)) continue
        unorderedItemRows.push(decorateRow(item, { QuotedQty: normalizeNumber(item.Quantity), $supplier: quote.$supplier }))
      }
    }
  }
  return {
    readyToOrder, unorderedItems: unorderedItemRows.length, unorderedItemRows,
    qtyDiscrepancy: qtyDiscrepancyRows.length, qtyDiscrepancyRows
  }
}

export function usePurchaseOrderPulse () {
  const records = useRecord()
  return records.remember('usePurchaseOrderPulse', () => {
    const quotations = useSupplierQuotationResource()
    const { allowed } = useResourceConfig(QUOTATIONS)
    const { openOrders, orderItemsOf } = usePurchaseOrderResource()
    const { baseCurrency, defaultCurrencyCode, convertCurrency, _C } = useCurrencyResource()
    const quotationCoverage = computed(() =>
      quotationCoverageOf(openOrders.value, orderItemsOf, quotations, records, allowed('read')))
    const deliveryWatch = computed(() => {
      const base = baseCurrency.value?.code || defaultCurrencyCode.value
      let openOrderValue = 0
      const dueIn7DaysRows = []
      for (const row of openOrders.value) {
        openOrderValue += convertCurrency(normalizeNumber(row.TotalAmount), row.Currency, base)
        if (isDueWithin(row)) dueIn7DaysRows.push(row)
      }
      return {
        dueIn7Days: dueIn7DaysRows.length, dueIn7DaysRows, openOrderValue,
        displayOpenOrderValue: _C(openOrderValue, true, base, base)
      }
    })
    const orderPipeline = computed(() => {
      const counts = Object.fromEntries(OPEN_STATES.map(state => [state, 0]))
      for (const row of openOrders.value) counts[progressOf(row)]++
      return counts
    })
    return computed(() => ({
      quotationCoverage: quotationCoverage.value, deliveryWatch: deliveryWatch.value, orderPipeline: orderPipeline.value
    }))
  })
}
