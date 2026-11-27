import { daysFromToday, toDateOnly, parseAnyDate } from 'src/utils/dateHelpers'
import { sortByDate } from 'src/utils/sortHelpers'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { defaultVisitFrequencyDays, visitFrequencyFor } from 'src/_resource/Operation/OutletVisits/composables/useVisitCadence'

const RESOURCE_NAME = 'OutletConsumptions'

export { sortByDate }

export const PENDING_INVOICE_GENERATION = 'PENDING_INVOICE_GENERATION'
export const INVOICE_GENERATED = 'INVOICE_GENERATED'
export const CANCELLED = 'CANCELLED'

export const WORKFLOW_STATES = [PENDING_INVOICE_GENERATION, INVOICE_GENERATED, CANCELLED]

export const TERMINAL_STATES = [CANCELLED]

export const IN_FLIGHT_STATES = WORKFLOW_STATES.filter((state) => !TERMINAL_STATES.includes(state))

export const PROGRESS_META = {
  [PENDING_INVOICE_GENERATION]: { label: 'New Consumption', color: 'warning', icon: 'receipt_long' },
  [INVOICE_GENERATED]: { label: 'Invoiced', color: 'positive', icon: 'task_alt' },
  [CANCELLED]: { label: 'Cancelled', color: 'negative', icon: 'block' }
}

export const RELATED_ROW_META = {
  ...PROGRESS_META,
  PENDING: { label: 'Pending', color: 'warning', icon: 'schedule' },
  ALLOCATED: { label: 'Allocated', color: 'primary', icon: 'inventory_2' },
  DELIVERED: { label: 'Delivered', color: 'positive', icon: 'local_shipping' },
  PENDING_PAYMENT: { label: 'Pending Payment', color: 'warning', icon: 'pending' },
  PARTIALLY_PAID: { label: 'Partially Paid', color: 'info', icon: 'payments' },
  PAID: { label: 'Paid', color: 'positive', icon: 'paid' },
  SUBMITTED: { label: 'Submitted', color: 'info', icon: 'assignment_returned' },
  AWAITING_INVOICE_ADJUSTMENT: { label: 'Awaiting Invoice Adjustment', color: 'warning', icon: 'request_quote' },
  AWAITING_WAREHOUSE_RECEIPT: { label: 'Awaiting Warehouse Receipt', color: 'purple', icon: 'warehouse' },
  COMPLETED: { label: 'Completed', color: 'positive', icon: 'check_circle' }
}

export const FALLBACK_META = { label: '—', color: 'grey-6', icon: 'help_outline' }

export const PROGRESS_STAMP_PREFIX = {
  [PENDING_INVOICE_GENERATION]: 'ProgressPendingInvoiceGeneration',
  [INVOICE_GENERATED]: 'ProgressInvoiceGenerated',
  [CANCELLED]: 'ProgressCancelled'
}

export const WORKFLOW_STAMPS = [
  { state: PENDING_INVOICE_GENERATION, prefix: 'ProgressPendingInvoiceGeneration', title: 'Consumption Recorded' },
  { state: INVOICE_GENERATED, prefix: 'ProgressInvoiceGenerated', title: 'Invoice Generated' },
  { state: CANCELLED, prefix: 'ProgressCancelled', title: 'Cancelled' }
]

const text = (value) => (value == null ? '' : String(value).trim())
const asRow = (value) => (value && typeof value === 'object' ? value : {})
const num = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function progressOf (row) {
  return text(asRow(row).Progress).toUpperCase()
}

export function progressColor (state) {
  return PROGRESS_META[text(state).toUpperCase()]?.color || FALLBACK_META.color
}

export function progressIcon (state) {
  return PROGRESS_META[text(state).toUpperCase()]?.icon || FALLBACK_META.icon
}

export function progressLabel (state) {
  const raw = text(state).toUpperCase()
  return PROGRESS_META[raw]?.label || raw || FALLBACK_META.label
}

export function relatedColor (state) {
  return RELATED_ROW_META[text(state).toUpperCase()]?.color || FALLBACK_META.color
}

export function relatedIcon (state) {
  return RELATED_ROW_META[text(state).toUpperCase()]?.icon || FALLBACK_META.icon
}

export function relatedLabel (state) {
  const raw = text(state).toUpperCase()
  return RELATED_ROW_META[raw]?.label || raw || FALLBACK_META.label
}

export function isActiveRow (row) {
  return text(asRow(row).Status || 'Active') === 'Active'
}

export function isCancelled (row) {
  const entry = asRow(row)
  return progressOf(entry) === CANCELLED || text(entry.Status).toUpperCase() === CANCELLED
}

export function isTerminal (row) {
  return TERMINAL_STATES.includes(progressOf(row))
}

export function findInvoiceFor (row, invoices = []) {
  const code = text(asRow(row).Code)
  if (!code) return null
  return (Array.isArray(invoices) ? invoices : [])
    .map(asRow)
    .find((invoice) => isActiveRow(invoice) &&
      progressOf(invoice) !== CANCELLED &&
      consumptionCodesOf(invoice).includes(code)) || null
}

export function consumptionCodesOf (invoice) {
  return text(asRow(invoice).OutletConsumptionCode)
    .split(',')
    .map(text)
    .filter(Boolean)
}

export const RESTOCK_IRREVERSIBLE = ['APPROVED', 'DELIVERED', 'PARTIALLY_DELIVERED']

export function cancellability (row) {
  const { allowed } = useResourceConfig(RESOURCE_NAME)

  if (allowed?.({ [RESOURCE_NAME]: 'cancelConsumption' }) !== true) {
    return { allowed: false, reason: 'You are not allowed to cancel a consumption.' }
  }
  if (isCancelled(row)) {
    return { allowed: false, reason: 'This consumption is already cancelled.' }
  }
  return { allowed: true, reason: '' }
}

export function isCancellable (row, dependents) {
  return cancellability(row, dependents).allowed
}

export function rejectableRestocks (restocks = []) {
  return (Array.isArray(restocks) ? restocks : [])
    .map(asRow)
    .filter(isActiveRow)
    .filter((restock) => text(restock.Code))
    .filter((restock) => ![...RESTOCK_IRREVERSIBLE, 'REJECTED'].includes(progressOf(restock)))
}

export function consumptionReturnRows (row, returns = []) {
  const record = asRow(row)
  const outletCode = text(record.OutletCode)
  const date = text(record.Date)
  if (!outletCode || !date) return []
  return (Array.isArray(returns) ? returns : [])
    .map(asRow)
    .filter((entry) => isActiveRow(entry) &&
      progressOf(entry) !== CANCELLED &&
      text(entry.OutletCode) === outletCode &&
      text(entry.Date) === date)
}

export function cancellableReturns (returns = []) {
  return (Array.isArray(returns) ? returns : [])
    .map(asRow)
    .filter((entry) => text(entry.Code))
    .filter((entry) => text(entry.InvoiceAdjustmentDone).toUpperCase() !== 'TRUE' &&
      text(entry.WarehouseActionCompleted).toUpperCase() !== 'TRUE')
}

const INVOICE_SETTLED = ['PAID', 'PARTIALLY_PAID']

export function cascadeOptionsFor (row, { invoice = null, restocks = [], returns = [] } = {}) {
  const liveRestocks = (Array.isArray(restocks) ? restocks : []).map(asRow).filter(isActiveRow)
    .filter((entry) => text(entry.Code) && progressOf(entry) !== 'REJECTED' && progressOf(entry) !== CANCELLED)
  const openRestocks = rejectableRestocks(liveRestocks)
  const blockedRestock = liveRestocks.find((entry) => RESTOCK_IRREVERSIBLE.includes(progressOf(entry)))

  const liveReturns = consumptionReturnRows(row, returns)
  const openReturns = cancellableReturns(liveReturns)
  const blockedReturn = liveReturns.find((entry) => !openReturns.includes(entry))

  const invoiceRow = asRow(invoice)
  const invoiceCode = text(invoiceRow.Code)
  const invoiceProgress = progressOf(invoiceRow)

  return {
    restock: {
      key: 'restock',
      label: 'Restock Request',
      icon: 'local_shipping',
      slug: 'outlet-restocks',
      exists: liveRestocks.length > 0,
      rows: openRestocks,
      linkCode: text(blockedRestock?.Code) || text(liveRestocks[0]?.Code),
      cancellable: openRestocks.length > 0 && !blockedRestock,
      message: !liveRestocks.length
        ? 'No restock involved in this consumption.'
        : blockedRestock
          ? 'Approved restock cannot be cancelled from here. Please use the Restock page to cancel.'
          : `Restock ${text(openRestocks[0]?.Code)} is still waiting for approval and will be rejected.`
    },
    returns: {
      key: 'returns',
      label: 'Outlet Returns',
      icon: 'assignment_return',
      slug: 'outlet-returns',
      exists: liveReturns.length > 0,
      rows: openReturns,
      linkCode: text(blockedReturn?.Code) || text(liveReturns[0]?.Code),
      cancellable: openReturns.length > 0 && !blockedReturn,
      message: !liveReturns.length
        ? 'No returns involved in this consumption.'
        : blockedReturn
          ? 'A return here was already credited or received, so it cannot be cancelled from this page. Please use the Return page.'
          : `${openReturns.length} return${openReturns.length === 1 ? '' : 's'} will be cancelled and their stock put back.`
    },
    invoice: {
      key: 'invoice',
      label: 'Consumption Invoice',
      icon: 'receipt_long',
      slug: 'outlet-consumption-invoices',
      exists: !!invoiceCode,
      rows: invoiceCode ? [invoiceRow] : [],
      linkCode: invoiceCode,
      cancellable: !!invoiceCode && !INVOICE_SETTLED.includes(invoiceProgress) && invoiceProgress !== CANCELLED,
      message: !invoiceCode
        ? 'No invoice involved in this consumption.'
        : INVOICE_SETTLED.includes(invoiceProgress)
          ? 'This invoice has already taken payment, so it cannot be cancelled from here. Please use the Invoice page.'
          : `Invoice ${invoiceCode} is still unpaid and will be cancelled.`
    }
  }
}

export function countsForUser (row, userId) { // eslint-disable-line no-unused-vars
  return !!row && isActiveRow(row)
}

export function isOwnedBy (row, userId) {
  return Boolean(text(userId)) && row?.CreatedBy === userId
}

export function editability (row, { userId, canCreateInvoice, invoices } = {}) {
  if (!isActiveRow(row) || progressOf(row) !== PENDING_INVOICE_GENERATION) {
    return { allowed: false, reason: 'Only active consumptions waiting for an invoice can be edited.' }
  }
  if (findInvoiceFor(row, invoices)) return { allowed: false, reason: 'This consumption is on an invoice.' }
  if (!isOwnedBy(row, userId) && canCreateInvoice !== true) {
    return { allowed: false, reason: 'You are not allowed to edit this consumption.' }
  }
  return { allowed: true, reason: '' }
}

export function isEditable (row, options) {
  return editability(row, options).allowed
}

export function stampOf (row, prefix) {
  const key = text(prefix)
  if (!key) return { at: '', by: '', comment: '' }
  const entry = asRow(row)
  return {
    at: text(entry[`${key}At`]),
    by: text(entry[`${key}By`]),
    comment: text(entry[`${key}Comment`])
  }
}

const todayISO = () => new Date().toISOString().slice(0, 10)

export function settledAt (row) {
  const stamp = stampOf(row, PROGRESS_STAMP_PREFIX[progressOf(row)])
  return stamp.at || text(asRow(row).Date) || asRow(row).CreatedAt || ''
}

export function consumptionRecentTime (row) {
  const entry = asRow(row)
  const raw = isCancelled(entry)
    ? (entry.UpdatedAt || entry.ProgressCancelledAt || entry.CreatedAt || entry.Date)
    : (entry.CreatedAt || entry.Date || entry.UpdatedAt)
  return raw != null && raw !== '' ? raw : ''
}

export const recentConsumptionAt = consumptionRecentTime

export function consumptionRecentDate (row) {
  return toDateOnly(consumptionRecentTime(row))
}

export function consumptionRecentAge (row) {
  const time = consumptionRecentTime(row)
  if (!time) return null
  const days = daysSince(time)
  return Number.isFinite(days) ? days : null
}

const timeMs = (row) => parseAnyDate(consumptionRecentTime(row))?.getTime() || 0

export function recentConsumptionsList (rows = []) {
  return (Array.isArray(rows) ? rows : [])
    .filter(isActiveRow)
    .slice()
    .sort((a, b) => {
      const diff = timeMs(b) - timeMs(a)
      if (diff !== 0) return diff
      return text(asRow(b).Code).localeCompare(text(asRow(a).Code))
    })
}

export function recentConsumptionForOutlet (outletCode, rowsSource) {
  const code = text(outletCode)
  if (!code) return { date: '', lastAt: '', days: null, row: null, count: 0 }

  let rows = []
  if (rowsSource instanceof Map) {
    rows = rowsSource.get(code) || []
  } else if (Array.isArray(rowsSource)) {
    rows = rowsSource.filter((r) => !r.OutletCode || text(r.OutletCode) === code)
  }

  const activeRows = rows.filter(isActiveRow)
  if (!activeRows.length) return { date: '', lastAt: '', days: null, row: null, count: 0 }

  let latestRow = null
  let latestMs = -Infinity
  let latestDate = ''
  const today = todayISO()

  for (const row of activeRows) {
    const ms = timeMs(row)
    const time = consumptionRecentTime(row)
    const date = toDateOnly(time)
    if (date && date <= today && (!latestDate || date > latestDate || (date === latestDate && ms > latestMs))) {
      latestDate = date
      latestMs = ms
      latestRow = row
    }
  }

  const days = latestDate ? daysSince(consumptionRecentTime(latestRow) || latestDate) : null
  return {
    date: latestDate,
    lastAt: latestDate,
    days: Number.isFinite(days) ? days : null,
    row: latestRow,
    count: activeRows.length
  }
}

export function daysSince (stampValue) {
  return -daysFromToday(stampValue)
}

export function workflowStamps (record) {
  const row = asRow(record)
  return WORKFLOW_STAMPS
    .map((stamp) => {
      const at = text(row[`${stamp.prefix}At`])
      const parsed = at ? new Date(at) : null
      return {
        state: stamp.state,
        title: stamp.title,
        by: text(row[`${stamp.prefix}By`]),
        at,
        comment: text(row[`${stamp.prefix}Comment`]),
        icon: progressIcon(stamp.state),
        color: progressColor(stamp.state),
        label: progressLabel(stamp.state),
        timestamp: parsed && !Number.isNaN(parsed.getTime()) ? parsed : null
      }
    })
    .filter((event) => event.by)
    .sort((a, b) => (a.timestamp?.getTime() ?? Infinity) - (b.timestamp?.getTime() ?? Infinity))
}

export { defaultVisitFrequencyDays, visitFrequencyFor }

export const OVERDUE_TIERS = [
  { label: 'On Schedule', caption: 'Within cadence', color: 'positive', factor: 1 },
  { label: 'Slightly Overdue', caption: 'Just past due', color: 'info', factor: 1.3 },
  { label: 'Overdue', caption: 'Needs a visit', color: 'warning', factor: 1.7 },
  { label: 'Critical', caption: 'Long neglected', color: 'negative', factor: Infinity }
]

export function overdueBands (frequencyDays) {
  const frequency = num(frequencyDays)
  if (frequency <= 0) return []
  return OVERDUE_TIERS.map((tier) => ({
    label: tier.label,
    caption: tier.caption,
    color: tier.color,
    max: tier.factor === Infinity ? Infinity : Math.round(frequency * tier.factor)
  }))
}

export function overdueBandOf (days, frequencyDays) {
  if (days === null || days === undefined || Number.isNaN(days)) return null
  const bands = overdueBands(frequencyDays)
  if (!bands.length) return null
  return bands.find((band) => days <= band.max) || null
}

export function overdueColor (days, frequencyDays) {
  return overdueBandOf(days, frequencyDays)?.color || FALLBACK_META.color
}

export function isOverdue (days, frequencyDays) {
  const frequency = num(frequencyDays)
  if (frequency <= 0 || days === null || days === undefined || Number.isNaN(days)) return false
  return days > frequency
}

export function useConsumptionProgress () {
  return {
    PENDING_INVOICE_GENERATION,
    INVOICE_GENERATED,
    CANCELLED,
    WORKFLOW_STATES,
    TERMINAL_STATES,
    IN_FLIGHT_STATES,
    WORKFLOW_STAMPS,
    PROGRESS_META,
    RELATED_ROW_META,
    FALLBACK_META,
    PROGRESS_STAMP_PREFIX,
    OVERDUE_TIERS,
    RESTOCK_IRREVERSIBLE,
    progressOf,
    progressColor,
    progressIcon,
    progressLabel,
    relatedColor,
    relatedIcon,
    relatedLabel,
    isActiveRow,
    isCancelled,
    isTerminal,
    findInvoiceFor,
    consumptionCodesOf,
    cancellability,
    isCancellable,
    rejectableRestocks,
    consumptionReturnRows,
    cancellableReturns,
    cascadeOptionsFor,
    countsForUser,
    isOwnedBy,
    editability,
    isEditable,
    stampOf,
    settledAt,
    recentConsumptionAt,
    consumptionRecentTime,
    consumptionRecentDate,
    consumptionRecentAge,
    recentConsumptionsList,
    recentConsumptionForOutlet,
    daysSince,
    workflowStamps,
    defaultVisitFrequencyDays,
    visitFrequencyFor,
    overdueBands,
    overdueBandOf,
    overdueColor,
    isOverdue,
    sortByDate
  }
}
