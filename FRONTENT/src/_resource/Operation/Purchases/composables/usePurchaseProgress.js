import { toDateTime24 } from 'src/utils/dateHelpers'

export const RESOURCE_NAME = 'Purchases'
export const ITEMS_RESOURCE = 'PurchaseItems'
export const PAYMENTS_RESOURCE = 'PurchasePayments'

export const PURCHASE_PROGRESS = {
  DRAFT: 'DRAFT',
  CONFIRMED: 'CONFIRMED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
}

export const STOCK_STATUS = {
  PENDING: 'PENDING',
  PARTIAL: 'PARTIAL',
  STOCKED: 'STOCKED'
}

export const PAYMENT_STATUS = {
  UNPAID: 'UNPAID',
  PARTIAL: 'PARTIAL',
  PAID: 'PAID'
}

export const PURCHASE_ITEM_PROGRESS = {
  PENDING: 'PENDING',
  PARTIAL: 'PARTIAL',
  STOCKED: 'STOCKED',
  CANCELLED: 'CANCELLED'
}

export const PROGRESS_META = {
  [PURCHASE_PROGRESS.DRAFT]: { label: 'Draft', color: 'grey-7', icon: 'edit_note' },
  [PURCHASE_PROGRESS.CONFIRMED]: { label: 'Confirmed', color: 'primary', icon: 'check_circle' },
  [PURCHASE_PROGRESS.COMPLETED]: { label: 'Completed', color: 'positive', icon: 'task_alt' },
  [PURCHASE_PROGRESS.CANCELLED]: { label: 'Cancelled', color: 'negative', icon: 'cancel' }
}

export const STOCK_STATUS_META = {
  [STOCK_STATUS.PENDING]: { label: 'Pending', color: 'warning', icon: 'inventory_2' },
  [STOCK_STATUS.PARTIAL]: { label: 'Partial', color: 'info', icon: 'inventory' },
  [STOCK_STATUS.STOCKED]: { label: 'Stocked', color: 'positive', icon: 'check_circle' }
}

export const PAYMENT_STATUS_META = {
  [PAYMENT_STATUS.UNPAID]: { label: 'Unpaid', color: 'negative', icon: 'payments' },
  [PAYMENT_STATUS.PARTIAL]: { label: 'Partial', color: 'warning', icon: 'account_balance_wallet' },
  [PAYMENT_STATUS.PAID]: { label: 'Paid', color: 'positive', icon: 'paid' }
}

export const ITEM_PROGRESS_META = {
  [PURCHASE_ITEM_PROGRESS.PENDING]: { label: 'Pending', color: 'warning', icon: 'hourglass_empty' },
  [PURCHASE_ITEM_PROGRESS.PARTIAL]: { label: 'Partial', color: 'info', icon: 'timelapse' },
  [PURCHASE_ITEM_PROGRESS.STOCKED]: { label: 'Stocked', color: 'positive', icon: 'check_circle' },
  [PURCHASE_ITEM_PROGRESS.CANCELLED]: { label: 'Cancelled', color: 'negative', icon: 'cancel' }
}

const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

const norm = (v) => String(v || '').trim().toUpperCase()

export function progressLabel (state) {
  return PROGRESS_META[norm(state)]?.label || String(state || '')
}

export function progressColor (state) {
  return PROGRESS_META[norm(state)]?.color || 'grey-6'
}

export function progressIcon (state) {
  return PROGRESS_META[norm(state)]?.icon || 'circle'
}

export function stockStatusLabel (state) {
  return STOCK_STATUS_META[norm(state)]?.label || String(state || '')
}

export function stockStatusColor (state) {
  return STOCK_STATUS_META[norm(state)]?.color || 'grey-6'
}

export function stockStatusIcon (state) {
  return STOCK_STATUS_META[norm(state)]?.icon || 'inventory_2'
}

export function paymentStatusLabel (state) {
  return PAYMENT_STATUS_META[norm(state)]?.label || String(state || '')
}

export function paymentStatusColor (state) {
  return PAYMENT_STATUS_META[norm(state)]?.color || 'grey-6'
}

export function paymentStatusIcon (state) {
  return PAYMENT_STATUS_META[norm(state)]?.icon || 'payments'
}

export function itemProgressLabel (state) {
  return ITEM_PROGRESS_META[norm(state)]?.label || String(state || '')
}

export function itemProgressColor (state) {
  return ITEM_PROGRESS_META[norm(state)]?.color || 'grey-6'
}

export function itemProgressIcon (state) {
  return ITEM_PROGRESS_META[norm(state)]?.icon || 'circle'
}

export function deriveItemStockProgress (qty, stockedQty) {
  const q = Math.max(0, num(qty))
  const s = Math.max(0, num(stockedQty))
  if (s <= 0) return PURCHASE_ITEM_PROGRESS.PENDING
  if (q > 0 && s >= q) return PURCHASE_ITEM_PROGRESS.STOCKED
  return PURCHASE_ITEM_PROGRESS.PARTIAL
}

export function deriveStockStatus (items = []) {
  const active = (Array.isArray(items) ? items : []).filter((item) => {
    if (!item) return false
    if (String(item.Status || 'Active').trim() === 'Inactive') return false
    return norm(item.Progress) !== PURCHASE_ITEM_PROGRESS.CANCELLED
  })
  if (!active.length) return STOCK_STATUS.PENDING

  let allStocked = true
  let anyStocked = false
  for (const item of active) {
    const q = Math.max(0, num(item.Quantity))
    const s = Math.max(0, num(item.StockedQuantity))
    if (s > 0) anyStocked = true
    if (q <= 0 || s < q) allStocked = false
  }
  if (allStocked) return STOCK_STATUS.STOCKED
  if (anyStocked) return STOCK_STATUS.PARTIAL
  return STOCK_STATUS.PENDING
}

export function derivePaymentStatus (totalAmount, paidAmount, roundOffAmount = 0) {
  const total = Math.max(0, num(totalAmount))
  const paid = Math.max(0, num(paidAmount))
  const roundOff = num(roundOffAmount)
  if (paid <= 0 && roundOff === 0) return PAYMENT_STATUS.UNPAID
  if (Math.round(paid * 100) - Math.round(roundOff * 100) >= Math.round(total * 100) && (total > 0 || paid > 0)) return PAYMENT_STATUS.PAID
  if (paid > 0) return PAYMENT_STATUS.PARTIAL
  return PAYMENT_STATUS.UNPAID
}

export function deriveParentProgress ({ currentProgress, stockStatus, paymentStatus } = {}) {
  const curr = norm(currentProgress)
  if (curr === PURCHASE_PROGRESS.DRAFT || curr === PURCHASE_PROGRESS.CANCELLED) return curr
  const stocked = norm(stockStatus) === STOCK_STATUS.STOCKED
  const paid = norm(paymentStatus) === PAYMENT_STATUS.PAID
  if (curr === PURCHASE_PROGRESS.CONFIRMED && stocked && paid) return PURCHASE_PROGRESS.COMPLETED
  if (curr === PURCHASE_PROGRESS.COMPLETED && (!stocked || !paid)) return PURCHASE_PROGRESS.CONFIRMED
  return curr || PURCHASE_PROGRESS.CONFIRMED
}

export function isPurchaseEditable (row) {
  if (!row || String(row.Status || 'Active').trim() !== 'Active') return false
  return norm(row.Progress) === PURCHASE_PROGRESS.DRAFT
}

export function canConfirmPurchase (row) {
  if (!row || String(row.Status || 'Active').trim() !== 'Active') return false
  return norm(row.Progress) === PURCHASE_PROGRESS.DRAFT
}

export function canCancelPurchase (row) {
  if (!row || String(row.Status || 'Active').trim() !== 'Active') return false
  return norm(row.Progress) === PURCHASE_PROGRESS.DRAFT
}

export function canForceCancelPurchase (row) {
  if (!row || String(row.Status || 'Active').trim() !== 'Active') return false
  const p = norm(row.Progress)
  return p === PURCHASE_PROGRESS.CONFIRMED || p === PURCHASE_PROGRESS.COMPLETED
}

export function canPostStock (row, stockStatus) {
  if (!row || String(row.Status || 'Active').trim() !== 'Active') return false
  return norm(row.Progress) === PURCHASE_PROGRESS.CONFIRMED && norm(stockStatus) !== STOCK_STATUS.STOCKED
}

export function canRecordPayment (row, paymentStatus) {
  if (!row || String(row.Status || 'Active').trim() !== 'Active') return false
  return norm(row.Progress) === PURCHASE_PROGRESS.CONFIRMED && norm(paymentStatus) !== PAYMENT_STATUS.PAID
}

export function buildProgressStamp (stage, actorName = '', comment = '') {
  const now = toDateTime24(new Date())
  const key = String(stage || '').trim().replace(/^(?:Progress)+/, '')
  if (!key) return {}
  return {
    [`Progress${key}At`]: now,
    [`Progress${key}By`]: String(actorName || '').trim(),
    ...(comment ? { [`Progress${key}Comment`]: String(comment).trim() } : {})
  }
}

export function usePurchaseProgress () {
  return {
    RESOURCE_NAME,
    ITEMS_RESOURCE,
    PAYMENTS_RESOURCE,
    PURCHASE_PROGRESS,
    STOCK_STATUS,
    PAYMENT_STATUS,
    PURCHASE_ITEM_PROGRESS,
    PROGRESS_META,
    STOCK_STATUS_META,
    PAYMENT_STATUS_META,
    ITEM_PROGRESS_META,
    progressLabel,
    progressColor,
    progressIcon,
    stockStatusLabel,
    stockStatusColor,
    stockStatusIcon,
    paymentStatusLabel,
    paymentStatusColor,
    paymentStatusIcon,
    itemProgressLabel,
    itemProgressColor,
    itemProgressIcon,
    deriveItemStockProgress,
    deriveStockStatus,
    derivePaymentStatus,
    deriveParentProgress,
    isPurchaseEditable,
    canConfirmPurchase,
    canCancelPurchase,
    canForceCancelPurchase,
    canPostStock,
    canRecordPayment,
    buildProgressStamp
  }
}
