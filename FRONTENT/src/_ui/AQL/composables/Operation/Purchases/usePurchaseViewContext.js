import { computed, inject } from 'vue'
import { useCurrency } from 'src/composables/useCurrency'
import { toDateOnly, toDateTime24 } from 'src/utils/dateHelpers'
import { usePurchaseResource } from 'src/_resource/Operation/Purchases/composables/usePurchaseResource'
import {
  PROGRESS_META, PURCHASE_PROGRESS, PURCHASE_ITEM_PROGRESS,
  progressLabel, progressColor, progressIcon,
  stockStatusLabel, stockStatusColor, stockStatusIcon,
  paymentStatusLabel, paymentStatusColor, paymentStatusIcon,
  deriveItemStockProgress, itemProgressLabel
} from 'src/_resource/Operation/Purchases/composables/usePurchaseProgress'
import { parseTaxDetails, normalizeTaxInclusive } from 'src/_resource/Operation/Purchases/composables/usePurchaseTotals'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

const contexts = new WeakMap()
const line = (label, value) => ({ label, value })
const values = rows => rows.filter(row => row.value !== '' && row.value != null)

function buildWorkflowEvents (row) {
  if (!row) return []
  const stageOrder = { DRAFT: 0, CONFIRMED: 1, COMPLETED: 2, CANCELLED: 3 }
  const candidates = [
    { state: 'DRAFT', at: row.CreatedAt, by: row.CreatedBy || row.Username, comment: '' },
    { state: 'CONFIRMED', at: row.ProgressConfirmedAt, by: row.ProgressConfirmedBy, comment: row.ProgressConfirmedComment },
    { state: 'COMPLETED', at: row.ProgressCompletedAt, by: row.ProgressCompletedBy, comment: '' },
    { state: 'CANCELLED', at: row.ProgressCancelledAt, by: row.ProgressCancelledBy, comment: row.ProgressCancelledComment }
  ]
  return candidates
    .filter(item => item.at || item.by || item.comment)
    .map(item => {
      const meta = PROGRESS_META[item.state] || {}
      return {
        state: item.state,
        label: meta.label || item.state,
        color: meta.color || 'grey',
        icon: meta.icon || 'circle',
        time: toDateTime24(item.at),
        ts: item.at ? new Date(item.at).getTime() : 0,
        by: item.by || '',
        comment: item.comment || ''
      }
    })
    .sort((a, b) => stageOrder[a.state] - stageOrder[b.state] || a.ts - b.ts)
}

function purchaseView (resourceRecord) {
  const source = usePurchaseResource()
  const { _C } = useCurrency()
  const record = resourceRecord.record
  const pending = resourceRecord.loading
  const money = (amount, currency) => _C(Number(amount) || 0, true, currency || record.value?.Currency || '', record.value?.Currency || '')

  const progress = computed(() => {
    const state = record.value?.Progress
    return { label: progressLabel(state), color: progressColor(state), icon: progressIcon(state) }
  })
  const stockStatus = computed(() => {
    const state = source.stockStatusOf(record.value?.Code)
    return { label: stockStatusLabel(state), color: stockStatusColor(state), icon: stockStatusIcon(state) }
  })
  const paymentStatus = computed(() => {
    const state = source.paymentStatusOf(record.value)
    return { label: paymentStatusLabel(state), color: paymentStatusColor(state), icon: paymentStatusIcon(state) }
  })

  const showChannelStatuses = computed(() => Boolean(record.value && record.value.Progress !== PURCHASE_PROGRESS.CANCELLED))
  const date = computed(() => toDateOnly(record.value?.Date))
  const header = computed(() => {
    const row = record.value
    if (!row) return []
    return values([
      line('Purchase Code', row.Code),
      line('Date', date.value),
      line('Supplier', source.displaySupplierName(row)),
      line('Warehouse', row.WarehouseCode ? source.warehouseName(row.WarehouseCode) : ''),
      line('Supplier Invoice No', row.SupplierInvoiceNo),
      line('Currency', row.Currency),
      line('Tax Mode', normalizeTaxInclusive(row.TaxInclusive) ? 'Tax Inclusive' : 'Tax Exclusive'),
      line('Recorded By', row.Username)
    ])
  })

  const itemRows = computed(() => source.itemsOf(record.value?.Code).map(row => {
    const qty = [row.Quantity, source.skuUom(row.SKU)].filter(value => value != null && value !== '').join(' ')
    const qtyRate = [qty, `Rate ${money(row.Rate)}`]
    if (Number(row.DiscountAmount) > 0) qtyRate.push(`Discount ${money(row.DiscountAmount)}`)
    const progress = row.Progress === PURCHASE_ITEM_PROGRESS.CANCELLED
      ? PURCHASE_ITEM_PROGRESS.CANCELLED
      : deriveItemStockProgress(row.Quantity, row.StockedQuantity)
    const stockCaption = progress === PURCHASE_ITEM_PROGRESS.PARTIAL
      ? `Partial (${row.StockedQuantity}/${row.Quantity})`
      : itemProgressLabel(progress)
    return {
      code: row.Code,
      name: source.skuName(row.SKU),
      qty,
      qtyRate: qtyRate.join(' · '),
      tax: row.TaxCode ? `${source.taxLabel(row.TaxCode)} (${money(row.TaxAmount)})` : '',
      lineTotal: money(row.LineTotal),
      stockCaption,
      remarks: row.Remarks || ''
    }
  }))

  const totals = computed(() => {
    const row = record.value
    if (!row) return { lines: [], taxDetails: [], total: '', balanceDue: '' }
    const taxDetails = parseTaxDetails(row.TaxDetails).map(entry => ({
      code: entry.TaxCode,
      name: entry.TaxName || entry.TaxCode,
      taxable: money(entry.TaxableAmount),
      tax: money(entry.TaxAmount)
    }))
    const lines = [
      line('Subtotal', money(row.SubtotalAmount)),
      ...(Number(row.DiscountAmount) > 0 ? [line('Discount', `-${money(row.DiscountAmount)}`)] : []),
      line('Taxable Amount', money(row.TotalTaxableAmount)),
      line('Tax Amount', money(row.TaxAmount)),
      ...(Number(row.ExtraCharges) > 0 ? [line('Extra Charges', money(row.ExtraCharges))] : []),
      line('Total Amount', money(source.totalAmountOf(row))),
      line('Paid Amount', money(source.paidAmountOf(row.Code))),
      ...(Number(row.RoundOffAmount) !== 0 ? [line('Round-Off', money(row.RoundOffAmount))] : []),
      line('Balance Due', money(source.balanceDueOf(row)))
    ]
    return { lines, taxDetails }
  })

  const paymentRows = computed(() => source.paymentsOf(record.value?.Code, { includeInactive: true }).map(row => {
    const active = String(row.Status || 'Active').trim() === 'Active'
    return {
      code: row.Code,
      label: [money(row.Amount), row.Mode].filter(Boolean).join(' · '),
      details: [
        toDateOnly(row.Date), row.Reference ? `Ref: ${row.Reference}` : '', row.Username
      ].filter(Boolean).join(' · '),
      remarks: row.Remarks || '',
      active,
      statusLabel: active ? 'Active' : 'Cancelled'
    }
  }))

  const events = computed(() => buildWorkflowEvents(record.value))
  const actionSummary = computed(() => values([
    line('Purchase', record.value?.Code),
    line('Date', date.value),
    line('Supplier', source.displaySupplierName(record.value)),
    line('Warehouse', record.value?.WarehouseCode ? source.warehouseName(record.value.WarehouseCode) : ''),
    line('Total', record.value ? money(source.totalAmountOf(record.value)) : '')
  ]))

  return {
    record, pending, progress, stockStatus, paymentStatus, showChannelStatuses, header, itemRows, totals, paymentRows, events, actionSummary
  }
}

export function usePurchaseViewContext (props = {}) {
  const resourceRecord = inject('resourceRecord')
  if (!contexts.has(resourceRecord)) contexts.set(resourceRecord, purchaseView(resourceRecord))
  const ui = useAQLConfig()
  return {
    ...contexts.get(resourceRecord),
    ui,
    rowDelay: index => ({ animationDelay: `${index * ui.rowStaggerMs}ms` }),
    gutterClass: computed(() => `q-gutter-y-${props.gutter || ui.gutterFallback}`)
  }
}
