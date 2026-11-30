import { computed, inject, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useAuth } from 'src/composables/core/useAuth'
import { useCurrency } from 'src/composables/useCurrency'
import { actionFailureMessage } from 'src/composables/resources/additionalActionsPipeline'
import { usePageState } from 'src/composables/resources/pageState/usePageState'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { usePageRecord } from 'src/composables/resources/usePageRecord'
import { useResourceNav } from 'src/composables/resources/useResourceNav'
import { humanizeString } from 'src/utils/appHelpers'
import { toDateTime24 } from 'src/utils/dateHelpers'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { useRFQRequirements } from 'src/_resource/Operation/RFQs/composables/useRFQRequirements'
import { useRFQResource } from 'src/_resource/Operation/RFQs/composables/useRFQResource'
import {
  RESOURCE_NAME, useSupplierQuotationResource
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationResource'
import {
  RECEIVED, canQuotationAction, isItemAvoided, progressColor, progressIcon, progressLabel, workflowStamps
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationProgress'
import {
  buildQuotationCancelNode, readRequirementFulfillment
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationPayload'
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
  const { skuLabelOf } = useSkuResource()
  const { getSupplierQuotation, quotationItemsOf } = useSupplierQuotationResource()
  const nav = useResourceNav()
  const relatedLoading = ref(true)
  const related = RELATED_RESOURCES.map(name => [name, usePageRecord(name)])
  const { allowed } = useResourceConfig('RFQs')
  const canReadRFQ = computed(() => allowed('read'))
  const linked = computed(() => Boolean(record.value?.RFQCode))
  onMounted(async () => {
    await Promise.allSettled(related
      .filter(([name]) => allowed('read', name) && (!name.startsWith('RFQ') || canReadRFQ.value))
      .map(([, page]) => page.reload()))
    relatedLoading.value = false
  })

  const rfq = computed(() => canReadRFQ.value ? getRFQ(record.value?.RFQCode) : null)
  const money = value => _C(value, true, record.value?.Currency, record.value?.Currency)
  const header = computed(() => [
    { label: 'Supplier', value: getSupplier(record.value?.SupplierCode)?.Name || record.value?.SupplierCode },
    ...HEADER.filter(([, key]) => key !== 'RFQCode' || linked.value)
      .map(([label, key, fallback]) => ({ key, label, value: record.value?.[key] || fallback }))
  ])
  const totals = computed(() => TOTALS.map(([label, key]) => ({ label, value: money(record.value?.[key]) })))
  const fulfillments = computed(() => FULFILLMENTS.map(key => {
    const value = record.value?.[key]
    return { label: humanizeString(key), value, color: FULFILLMENT_COLORS.get(value) || 'grey-7' }
  }))
  const itemRows = computed(() => {
    const items = quotationItemsOf(record.value?.Code)
    const source = linked.value && canReadRFQ.value ? linesOf(record.value.RFQCode) : []
    if (!source.length) return items.map(item => {
      const sku = skuLabelOf(item.SKU)
      return {
        code: item.Code, sku: item.SKU, primary: sku.primary, secondary: sku.secondary, description: item.Description,
        quoted: true, quotedQty: item.Quantity, quotedUom: item.UOM, moq: item.MOQ, avoided: isItemAvoided(item),
        rate: item.Rate, lineTotal: lineTotal(item), quality: item.QualityFulfillment, delivery: item.DeliveryFulfillment,
        remarks: item.Remarks
      }
    })
    const quotes = new Map(items.map(item => [item.RFQItemCode, item]))
    return source.map(line => {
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
    if (!linked.value) return []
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

  const { user } = useAuth()
  const { notify } = useQuasar()
  const cancelState = usePageState({}, { persist: false })
  const cancelOpen = ref(false)
  const cancelBusy = ref(false)
  const cancelReason = ref('')
  const cancelError = ref('')
  const canCancel = quote => canQuotationAction(quote, 'Cancel') && allowed('Cancel', RESOURCE_NAME, quote)
  const openCancel = ({ record: quote }) => {
    if (cancelOpen.value || cancelBusy.value || !canCancel(quote)) return
    cancelState.reset()
    cancelReason.value = ''
    cancelError.value = ''
    cancelOpen.value = true
  }
  const confirmCancel = async () => {
    if (cancelBusy.value || !cancelOpen.value || !cancelReason.value.trim()) return
    const quote = getSupplierQuotation(record.value?.Code)
    if (!canCancel(quote)) {
      cancelError.value = 'This quotation can no longer be cancelled.'
      return
    }
    cancelState.reset()
    cancelError.value = ''
    const nodes = buildQuotationCancelNode(quote, cancelReason.value, user.value?.name || user.value?.email || '')
    const applied = cancelState.applyNodes(nodes)
    if (!applied.valid) {
      cancelError.value = applied.message
      return
    }
    cancelBusy.value = true
    try {
      const result = await cancelState.run({ notify: false })
      if (!result?.success) {
        cancelError.value = actionFailureMessage(result?.response) || result?.errors?.[0]?.message || 'Could not cancel this quotation.'
        return
      }
      cancelOpen.value = false
      cancelState.reset()
      notify({ type: 'positive', message: 'Quotation cancelled.', position: 'top' })
    } catch (error) {
      cancelError.value = error?.message || 'Could not cancel this quotation.'
    } finally {
      cancelBusy.value = false
    }
  }

  const view = {
    ui, record, linked, header, totals, fulfillments, itemRows, requirements, requirementCounts, events,
    money, progressColor, progressIcon, progressLabel, toDateTime24, canReadRFQ,
    canCancel, cancelOpen, cancelBusy, cancelReason, cancelError, openCancel, confirmCancel,
    pending: computed(() => Boolean(loading?.value || relatedLoading.value)),
    rowDelay: index => ({ animationDelay: `${index * ui.rowStaggerMs}ms` }),
    openRFQ: code => {
      if (canReadRFQ.value && code) nav.goTo('view', { scope: 'operation', resourceSlug: 'rfqs', code })
    }
  }
  views.set(resourceRecord, view)
  return view
}
