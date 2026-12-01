import { isMatch } from 'date-fns'
import { normalizeNumber } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderTotals'
import { canReceive } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderProgress'
import {
  ACCEPTED, REJECTED, STOCK, RETURN, NONE, REJECTION_RESOLUTIONS,
  DRAFT, CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED, PENDING, isActiveRow, progressOf
} from './usePOReceivingProgress'

const EMPTY_BALANCE = { accepted: 0, rejected: 0, confirmedAccepted: 0 }
const rowKey = row => row?.key || row?.Code || row?.PurchaseOrderItemCode
const text = value => String(value ?? '').trim()

export const acceptedQty = row => row?.Type === ACCEPTED ? normalizeNumber(row?.Quantity) : 0

export function buildInspectionLedger (receivings, itemsOf) {
  const all = new Map()
  const byReceiving = new Map()
  for (const receiving of receivings) {
    const own = new Map()
    const confirmed = [CONFIRMED, IN_PROGRESS, COMPLETED].includes(progressOf(receiving))
    byReceiving.set(receiving.Code, own)
    for (const item of itemsOf(receiving.Code)) {
      const code = item.PurchaseOrderItemCode
      if (!code || progressOf(item) === CANCELLED) continue
      const accepted = acceptedQty(item)
      const rejected = item.Type === REJECTED ? normalizeNumber(item.Quantity) : 0
      for (const index of [all, own]) {
        if (!index.has(code)) index.set(code, { ...EMPTY_BALANCE })
        const total = index.get(code)
        total.accepted += accepted
        total.rejected += rejected
        if (confirmed) total.confirmedAccepted += accepted
      }
    }
  }
  return { all, byReceiving }
}

export function balanceForOrderItem (item, ledger, exceptCode = '') {
  const total = ledger.all.get(item.Code) || EMPTY_BALANCE
  const except = ledger.byReceiving.get(exceptCode)?.get(item.Code) || EMPTY_BALANCE
  const ordered = normalizeNumber(item.Quantity)
  const priorAccepted = total.accepted - except.accepted
  const priorRejected = total.rejected - except.rejected
  return { ordered, priorAccepted, priorRejected, remaining: ordered - priorAccepted,
    confirmedAccepted: total.confirmedAccepted - except.confirmedAccepted }
}

export function balanceCaption ({ ordered, priorAccepted, priorRejected, remaining }) {
  return [
    `Ordered ${ordered}`, `Accepted ${priorAccepted}`, priorRejected > 0 && `Rejected ${priorRejected}`, `Remaining ${remaining}`
  ].filter(Boolean).join(' · ')
}

export function computeReceivingProgress (items, currentProgress) {
  if ([DRAFT, CANCELLED].includes(currentProgress)) return currentProgress
  const active = items.filter(isActiveRow)
  if (active.length > 0 && active.every(item => progressOf(item) === COMPLETED)) return COMPLETED
  return active.some(item => [IN_PROGRESS, COMPLETED].includes(progressOf(item))) ? IN_PROGRESS : CONFIRMED
}

export function confirmedReceivingProgress (items) {
  return computeReceivingProgress(items, CONFIRMED) === COMPLETED ? COMPLETED : CONFIRMED
}

export function receivingItemSummary (items) {
  let accepted = 0
  let rejected = 0
  let settled = 0
  for (const row of items) {
    accepted += acceptedQty(row)
    if (row.Type === REJECTED) rejected += normalizeNumber(row.Quantity)
    if (progressOf(row) === COMPLETED) settled++
  }
  return { count: items.length, accepted, rejected, settled }
}

export const newRejection = (poItemCode, key) => ({
  key, PurchaseOrderItemCode: poItemCode, Type: REJECTED, Resolution: RETURN, Quantity: '', Comment: ''
})

export function seedInspectionEntries (orderItems, savedItems = [], defaultQty) {
  const accepted = new Map()
  const remaining = []
  const activeCodes = new Set(orderItems.map(line => line.Code))
  const getDefaultQty = savedItems.length ? null : defaultQty
  for (const row of savedItems) {
    const entry = {
      key: row.Code, Code: row.Code, PurchaseOrderItemCode: row.PurchaseOrderItemCode,
      Type: row.Type, Resolution: row.Resolution, Quantity: row.Quantity, Comment: row.Type === ACCEPTED ? '' : row.Comment
    }
    if (row.Type === ACCEPTED && !accepted.has(row.PurchaseOrderItemCode)) accepted.set(row.PurchaseOrderItemCode, entry)
    else remaining.push(entry)
  }
  return [
    ...orderItems.map(row => accepted.get(row.Code) || {
      key: `accepted:${row.Code}`, PurchaseOrderItemCode: row.Code, Type: ACCEPTED, Resolution: STOCK,
      Quantity: getDefaultQty ? Math.max(0, getDefaultQty(row)) : '', Comment: ''
    }),
    ...remaining,
    ...[...accepted.values()].filter(row => !activeCodes.has(row.PurchaseOrderItemCode))
  ]
}

export function receivingDraftErrors (record, entries, order, orderItems, step = 3) {
  const header = {}
  if (!canReceive(order)) header.PurchaseOrderCode = 'Select an active purchase order open for receiving.'
  if (!isMatch(text(record?.Date), 'yyyy-MM-dd')) header.Date = 'Enter a valid receiving date.'
  const errors = new Map()
  let first = Object.values(header)[0] || ''
  if (step === 1) return { header, errors, message: first }
  const lineCodes = new Set(orderItems.map(row => row.Code))
  const accepted = new Set()
  let count = 0
  for (const row of entries) {
    const quantity = Number(row.Quantity)
    if (row.Type === ACCEPTED && quantity === 0 && !text(row.Comment)) continue
    const fields = {}
    if (!lineCodes.has(row.PurchaseOrderItemCode)) fields.Quantity = 'This purchase order line is no longer active.'
    else if (!Number.isFinite(quantity) || quantity <= 0) fields.Quantity = 'Enter a quantity greater than zero.'
    else count++
    if (row.Type === ACCEPTED) {
      if (accepted.has(row.PurchaseOrderItemCode)) fields.Quantity = 'Use one accepted row for each purchase order item.'
      if (row.Resolution !== STOCK) fields.Resolution = 'Accepted items must go to stock.'
      accepted.add(row.PurchaseOrderItemCode)
    } else if (row.Type === REJECTED) {
      if (!REJECTION_RESOLUTIONS.includes(row.Resolution)) fields.Resolution = 'Select a resolution.'
      if (!text(row.Comment)) fields.Comment = 'Enter the reason for this rejection.'
    } else fields.Quantity = 'Choose an accepted or rejected item.'
    if (Object.keys(fields).length) {
      errors.set(rowKey(row), fields)
      first ||= Object.values(fields)[0]
    }
  }
  return { header, errors, message: first || (!count ? 'Enter at least one delivered item.' : '') }
}

export const isEnteredItem = row => normalizeNumber(row?.Quantity) > 0

export const completesOnConfirm = row => row.Type === REJECTED && row.Resolution === NONE && progressOf(row) === PENDING
