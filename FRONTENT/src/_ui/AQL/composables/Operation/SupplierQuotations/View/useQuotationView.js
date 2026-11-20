import { computed, inject, onMounted, ref } from 'vue'
import { useCurrency } from 'src/composables/useCurrency'
import { findResourceConfig } from 'src/composables/resources/useResourceConfig'
import { usePageRecord } from 'src/composables/resources/usePageRecord'
import { useResourceNav } from 'src/composables/resources/useResourceNav'
import { humanizeString } from 'src/utils/appHelpers'
import { toDateTime24 } from 'src/utils/dateHelpers'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import { useRFQRequirements } from 'src/_resource/Operation/RFQs/composables/useRFQRequirements'
import { useRFQResource } from 'src/_resource/Operation/RFQs/composables/useRFQResource'
import { useSupplierQuotationResource } from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationResource'
import {
  RECEIVED, isItemAvoided, progressColor, progressIcon, progressLabel, workflowStamps
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationProgress'
import { readRequirementFulfillment } from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationPayload'
import { lineTotal } from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationTotals'

const RELATED_RESOURCES = ['SupplierQuotationItems', 'RFQs', 'RFQItems', 'Suppliers', 'Currencies', 'SKUs', 'Products']
const HEADER = [
  ['RFQ', 'RFQCode'], ['Quotation Date', 'Date'], ['Valid Until', 'ValidUntilDate'],
  ['Supplier Reference', 'SupplierQuotationReference'], ['Currency', 'Currency'],
  ['Partial Quoting', 'PartialQuoting', 'No'], ['Remarks', 'Remarks']
]
const TOTALS = [
  ['Subtotal', 'SubtotalAmount'], ['Discount', 'DiscountAmount'], ['Tax', 'TaxAmount'],
  ['Recoverable Tax', 'RecoverableTaxAmount'], ['Extra Charges', 'ExtraCharges'], ['Total', 'TotalAmount']
]
const FULFILLMENTS = ['ItemFulfillment', 'QuantityFulfillment', 'DeliveryFulfillment', 'QualityFulfillment']
const FULFILLMENT_COLORS = new Map([['Yes', 'positive'], ['Partial', 'warning'], ['No', 'negative']])
const views = new WeakMap()

export function useQuotationView () {
  const resourceRecord = inject('resourceRecord')
  if (views.has(resourceRecord)) return views.get(resourceRecord)

  const { record, loading } = resourceRecord
  const ui = useAQLConfig()
  const { _C } = useCurrency()
  const { snapshot } = useRFQRequirements()
  const { getRFQ, linesOf } = useRFQResource()
  const { getSupplier } = useSupplierResource()
  const { quotationItemsOf } = useSupplierQuotationResource()
  const nav = useResourceNav()
  const relatedLoading = ref(true)
  const related = RELATED_RESOURCES.map(name => [name, usePageRecord(name)])
  onMounted(async () => {
    await Promise.allSettled(related
      .filter(([name]) => findResourceConfig(name)?.permissions?.canRead !== false)
      .map(([, page]) => page.reload()))
    relatedLoading.value = false
  })

  const canReadRFQ = computed(() => Boolean(findResourceConfig('RFQs')?.permissions?.canRead))
  const rfq = computed(() => canReadRFQ.value ? getRFQ(record.value?.RFQCode) : null)
  const money = value => _C(value, true, record.value?.Currency, record.value?.Currency)
  const header = computed(() => [
    { label: 'Supplier', value: getSupplier(record.value?.SupplierCode)?.Name || record.value?.SupplierCode },
    ...HEADER.map(([label, key, fallback]) => ({ key, label, value: record.value?.[key] || fallback }))
  ])
  const totals = computed(() => TOTALS.map(([label, key]) => ({ label, value: money(record.value?.[key]) })))
  const fulfillments = computed(() => FULFILLMENTS.map(key => {
    const value = record.value?.[key]
    return { label: humanizeString(key), value, color: FULFILLMENT_COLORS.get(value) || 'grey-7' }
  }))
  const itemRows = computed(() => {
    const quotes = new Map(quotationItemsOf(record.value?.Code).map(item => [item.RFQItemCode, item]))
    return linesOf(record.value?.RFQCode).map(line => {
      const item = quotes.get(line.code)
      return {
        code: line.code, sku: line.sku, primary: line.primary, secondary: line.secondary,
        description: line.description, requestedQty: line.quantity, requestedUom: line.uom,
        quoted: Boolean(item), quotedQty: item?.Quantity, quotedUom: item?.UOM || line.uom,
        moq: item?.MOQ, avoided: isItemAvoided(item), rate: item?.Rate, lineTotal: item ? lineTotal(item) : null,
        quality: item?.QualityFulfillment, delivery: item?.DeliveryFulfillment, remarks: item?.Remarks
      }
    })
  })
  const requirements = computed(() => {
    const answers = readRequirementFulfillment(record.value?.RequirementFulfillment)
    const selected = rfq.value ? snapshot(rfq.value).selected : Object.entries(answers).map(([column, answer]) => ({
      column, name: humanizeString(column.replace(/^Requirement/, '')), type: answer.type
    }))
    return selected.map(({ column, name, type, options, weight }) => {
      const answer = answers[column]
      const value = answer?.option ?? answer?.value
      const option = options?.find(entry => entry.name === answer?.option)
      const covered = answer?.type === type && value != null && (type !== 'fixed' || !options || Boolean(option))
      return {
        key: column, label: name, value, note: answer?.note, covered,
        statusLabel: covered ? 'Covered' : 'Missing', statusColor: covered ? 'positive' : 'negative',
        points: option?.points, weight: type === 'fixed' ? weight : null
      }
    })
  })
  const requirementCounts = computed(() => ({
    covered: requirements.value.filter(entry => entry.covered).length, total: requirements.value.length
  }))
  const events = computed(() => {
    const quote = record.value
    if (!quote) return []
    return [{
      state: RECEIVED, label: progressLabel(RECEIVED), title: 'Quotation Captured',
      color: progressColor(RECEIVED), icon: progressIcon(RECEIVED),
      by: quote.CreatedBy || quote.Username, at: quote.CreatedAt || quote.Date
    }, ...workflowStamps(quote)]
  })

  const view = {
    ui, record, header, totals, fulfillments, itemRows, requirements, requirementCounts, events,
    money, progressColor, progressIcon, progressLabel, toDateTime24, canReadRFQ,
    pending: computed(() => Boolean(loading?.value || relatedLoading.value)),
    rowDelay: index => ({ animationDelay: `${index * ui.rowStaggerMs}ms` }),
    openRFQ: code => {
      if (canReadRFQ.value && code) nav.goTo('view', { scope: 'operation', resourceSlug: 'rfqs', code })
    }
  }
  views.set(resourceRecord, view)
  return view
}
