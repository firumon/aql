import { computed, inject } from 'vue'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { useResourceNav } from 'src/composables/resources/useResourceNav'
import { toDateOnly, toDateTime24 } from 'src/utils/dateHelpers'
import { parseCodes } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderProgress'
import { RESOURCE_NAME, usePOReceivingResource } from 'src/_resource/Operation/POReceivings/composables/usePOReceivingResource'
import { receivingItemSummary } from 'src/_resource/Operation/POReceivings/composables/usePOReceivingInspection'
import {
  progressLabel, progressColor, progressIcon, itemProgressLabel, itemProgressColor, resolutionLabel, resolutionColor, workflowStamps
} from 'src/_resource/Operation/POReceivings/composables/usePOReceivingProgress'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

const contexts = new WeakMap()
const LINKS = [
  { label: 'Purchase Order', field: 'PurchaseOrderCode', resource: 'PurchaseOrders', slug: 'purchase-orders' },
  { label: 'Procurements', field: 'ProcurementCodes', resource: 'Procurements', slug: 'procurements' }
]
const line = (label, value) => ({ label, value })
const values = rows => rows.filter(row => row.value !== '' && row.value != null)

function receivingView (resourceRecord) {
  const source = usePOReceivingResource()
  const { allowed } = useResourceConfig(RESOURCE_NAME)
  const nav = useResourceNav()
  const record = resourceRecord.record
  const pending = resourceRecord.loading
  const progress = computed(() => {
    const state = record.value?.Progress
    return { label: progressLabel(state), color: progressColor(state), icon: progressIcon(state) }
  })
  const date = computed(() => toDateOnly(record.value?.Date))
  const details = computed(() => {
    const row = record.value
    return [
      line('Supplier', source.supplierName(row?.SupplierCode)), line('Warehouse', source.warehouseName(row?.WarehouseCode)),
      line('Supplier Reference', row?.SupplierReference)
    ]
  })
  const header = computed(() => values([
    line('Receiving Code', record.value?.Code), line('Date', date.value), ...details.value, line('Inspected By', record.value?.Username)
  ]))
  const linkedRecords = computed(() => LINKS.map(link => ({
    ...link, codes: parseCodes(record.value?.[link.field]), clickable: allowed('read', link.resource)
  })).filter(link => link.codes.length))
  const items = computed(() => source.itemsOf(record.value?.Code))
  const itemRows = computed(() => items.value.map(row => ({
    code: row.Code, name: source.skuName(row.SKU), type: row.Type, qty: [row.Quantity, row.UOM].filter(Boolean).join(' '),
    resolution: resolutionLabel(row.Resolution), resolutionColor: resolutionColor(row.Resolution),
    progress: itemProgressLabel(row.Progress), progressColor: itemProgressColor(row.Progress),
    comment: row.Comment,
    stamps: [
      { label: 'Started', at: row.ProgressInProgressAt, by: row.ProgressInProgressBy, comment: row.ProgressInProgressComment },
      { label: 'Finished', at: row.ProgressCompletedAt, by: row.ProgressCompletedBy, comment: row.ProgressCompletedComment }
    ].filter(stamp => stamp.at || stamp.by || stamp.comment).map(stamp => ({ ...stamp, at: toDateTime24(stamp.at) }))
  })))
  const summary = computed(() => {
    const { accepted, rejected, count, settled } = receivingItemSummary(items.value)
    return [line('Item Entries', count), line('Accepted Qty', accepted), line('Rejected Qty', rejected), line('Items Settled', settled)]
  })
  const events = computed(() => workflowStamps(record.value))
  const actionSummary = computed(() => values([
    line('Receiving', record.value?.Code), line('Date', date.value),
    line('Purchase Order', record.value?.PurchaseOrderCode), ...details.value
  ]))
  return {
    record, pending, progress, header, linkedRecords, items, itemRows, summary, events, actionSummary,
    openLink: (link, code) => {
      if (allowed('read', link.resource)) nav.goTo('view', { scope: 'operation', resourceSlug: link.slug, code })
    }
  }
}

export function useReceivingView (props = {}) {
  const resourceRecord = inject('resourceRecord')
  if (!contexts.has(resourceRecord)) contexts.set(resourceRecord, receivingView(resourceRecord))
  const ui = useAQLConfig()
  return {
    ...contexts.get(resourceRecord), ui,
    rowDelay: index => ({ animationDelay: `${index * ui.rowStaggerMs}ms` }),
    gutterClass: computed(() => `q-gutter-y-${props.gutter || ui.gutterFallback}`)
  }
}
