import { computed, inject, onMounted, ref } from 'vue'
import { useCurrency } from 'src/composables/useCurrency'
import { usePageRecord } from 'src/composables/resources/usePageRecord'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { useResourceNav } from 'src/composables/resources/useResourceNav'
import { humanizeString } from 'src/utils/appHelpers'
import { toDateOnly, toDateTime24 } from 'src/utils/dateHelpers'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import { useTaxResource } from 'src/_resource/Master/Taxes/composables/useTaxResource'
import { useWarehouseResource } from 'src/_resource/Master/Warehouses/composables/useWarehouseResource'
import { usePurchaseOrderResource } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderResource'
import {
  chargeLabel, parseCodes, progressColor, progressIcon, progressLabel, workflowStamps
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderProgress'
import {
  parsePurchaseOrderRequirements, usePurchaseOrderRequirements
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderRequirements'
import { lineTotal, parseExtraChargesBreakup } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderTotals'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

const RELATED_RESOURCES = ['PurchaseOrderItems', 'Suppliers', 'Warehouses', 'Currencies', 'SKUs', 'Products', 'Taxes']
const LINKS = [
  { label: 'Supplier Quotations', field: 'SupplierQuotationCodes', legacyField: 'SupplierQuotationCode',
    resource: 'SupplierQuotations', slug: 'supplier-quotations' },
  { label: 'Procurements', field: 'ProcurementCodes', legacyField: 'ProcurementCode',
    resource: 'Procurements', slug: 'procurements' }
]
const TOTALS = [
  ['Subtotal', 'SubtotalAmount'], ['Discount', 'DiscountAmount'], ['Tax', 'TaxAmount'],
  ['Recoverable Tax', 'RecoverableTaxAmount'], ['Extra Charges', 'ExtraCharges']
]
const views = new WeakMap()

export function usePurchaseOrderView () {
  const resourceRecord = inject('resourceRecord')
  if (views.has(resourceRecord)) return views.get(resourceRecord)

  const { record, loading } = resourceRecord
  const ui = useAQLConfig()
  const nav = useResourceNav()
  const { allowed } = useResourceConfig('PurchaseOrders')
  const { _C } = useCurrency()
  const { getSupplier } = useSupplierResource()
  const { getWarehouse } = useWarehouseResource()
  const { getSku } = useSkuResource()
  const { getTax } = useTaxResource()
  const { orderItemsOf } = usePurchaseOrderResource()
  const { catalogue } = usePurchaseOrderRequirements()
  const relatedLoading = ref(true)
  const related = RELATED_RESOURCES.map(name => [name, usePageRecord(name)])

  onMounted(async () => {
    await Promise.allSettled(related.filter(([name]) => allowed('read', name)).map(([, page]) => page.reload()))
    relatedLoading.value = false
  })

  const header = computed(() => {
    const order = record.value || {}
    return [
      { label: 'PO Code', value: order.Code },
      { label: 'Supplier', value: getSupplier(order.SupplierCode)?.Name || order.SupplierCode },
      { label: 'PO Date', value: toDateOnly(order.PODate) || order.PODate },
      { label: 'Expected Delivery Date', value: toDateOnly(order.ExpectedDeliveryDate) || order.ExpectedDeliveryDate },
      { label: 'Ship-to Warehouse', value: getWarehouse(order.ShipToWarehouseCode)?.name || order.ShipToWarehouseCode },
      { label: 'Created By', value: order.Username },
      { label: 'Currency', value: order.Currency }
    ]
  })

  const linkedRecords = computed(() => LINKS.map(link => ({
    ...link, codes: parseCodes(record.value?.[link.field] || record.value?.[link.legacyField]),
    clickable: allowed('read', link.resource)
  })).filter(link => link.codes.length))

  const progress = computed(() => {
    const state = record.value?.Progress
    return { label: progressLabel(state), color: progressColor(state), icon: progressIcon(state) }
  })

  const money = (value, showSymbol = true) => _C(value, showSymbol, record.value?.Currency, record.value?.Currency)
  const itemRows = computed(() => orderItemsOf(record.value?.Code).map(item => {
    const tax = item.TaxCode ? getTax(item.TaxCode)?.name || item.TaxCode : ''
    const qtyLabel = [item.Quantity, item.UOM].filter(value => value != null && value !== '').join(' ')
    const rate = money(item.Rate, false)
    return {
      code: item.Code, sku: item.SKU, productName: getSku(item.SKU)?.productName || item.SKU,
      taxMeta: [tax, item.SupplierItemCode].filter(Boolean).join(' · '),
      description: item.Description, remarks: item.Remarks,
      qtyRate: `\u2066\u2068${qtyLabel}\u2069 × \u2068${rate}\u2069\u2069`,
      total: `\u2068${money(lineTotal(item))}\u2069`
    }
  }))

  const totals = computed(() => {
    const order = record.value || {}
    const amounts = TOTALS.map(([label, field]) => ({ label, value: money(order[field]) }))
    const charges = Object.entries(parseExtraChargesBreakup(order.ExtraChargesBreakup))
      .filter(([, value]) => value !== 0)
      .map(([key, value]) => ({ label: chargeLabel(key), value: money(value), part: true }))
    return [...amounts, ...charges, { label: 'Total', value: money(order.TotalAmount), total: true }]
  })

  const terms = computed(() => {
    const labels = new Map(catalogue.value.map(({ column, name }) => [column, name]))
    return Object.entries(parsePurchaseOrderRequirements(record.value?.Requirements))
      .filter(([, term]) => term.type === 'fixed' ? term.options.length : term.value != null || term.note)
      .map(([column, term]) => ({ ...term, column, label: labels.get(column) || humanizeString(column.slice('Requirement'.length)) }))
  })

  const view = {
    ui, record, header, linkedRecords, progress, itemRows, totals, terms,
    internalNotes: computed(() => String(record.value?.InternalNotes ?? '')),
    events: computed(() => workflowStamps(record.value).map(event => ({ ...event, time: toDateTime24(event.at) || event.at }))),
    pending: computed(() => Boolean(loading?.value || relatedLoading.value)),
    rowDelay: index => ({ animationDelay: `${index * ui.rowStaggerMs}ms` }),
    openLink: (link, code) => {
      if (allowed('read', link.resource)) nav.goTo('view', { scope: 'operation', resourceSlug: link.slug, code })
    }
  }
  views.set(resourceRecord, view)
  return view
}
