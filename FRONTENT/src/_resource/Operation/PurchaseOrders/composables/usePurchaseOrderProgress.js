import { daysFromToday, toDateTime24 } from 'src/utils/dateHelpers'

export { parsePrItemCodeCsv as parseCodes } from 'src/_resource/Operation/RFQs/composables/useRFQProgress'

export const CREATED = 'CREATED'
export const APPROVED = 'APPROVED'
export const SENT = 'SENT'
export const ACKNOWLEDGED = 'ACKNOWLEDGED'
export const SUPPLIER_CONFIRMED = 'SUPPLIER_CONFIRMED'
export const RECEIVED = 'RECEIVED'
export const CLOSED = 'CLOSED'
export const CANCELLED = 'CANCELLED'

export const AWAITING_STATES = [SENT, ACKNOWLEDGED, SUPPLIER_CONFIRMED]
export const RECEIVABLE_STATES = [APPROVED, SENT, ACKNOWLEDGED, SUPPLIER_CONFIRMED]
export const OPEN_STATES = [CREATED, APPROVED, ...AWAITING_STATES, RECEIVED]
export const DONE_STATES = [CLOSED, CANCELLED]
export const CANCELABLE_STATES = [CREATED, APPROVED, SENT, ACKNOWLEDGED]
export const CLOSEABLE_STATES = [SUPPLIER_CONFIRMED, RECEIVED]
export const EDITABLE_STATES = [CREATED]

export const PROGRESS_META = {
  [CREATED]: { label: 'Created', color: 'blue-grey', icon: 'edit_note' },
  [APPROVED]: { label: 'Internally Approved', color: 'positive', icon: 'verified', stamp: 'ProgressApproved' },
  [SENT]: { label: 'Sent to Supplier', color: 'primary', icon: 'send', stamp: 'ProgressSent' },
  [ACKNOWLEDGED]: { label: 'Supplier Acknowledged', color: 'info', icon: 'done', stamp: 'ProgressAcknowledged' },
  [SUPPLIER_CONFIRMED]: { label: 'Confirmed by Supplier', color: 'teal', icon: 'thumb_up', stamp: 'ProgressSupplierConfirmed' },
  [RECEIVED]: { label: 'Received', color: 'purple', icon: 'inventory_2', stamp: 'ProgressReceived' },
  [CLOSED]: { label: 'Closed', color: 'positive', icon: 'lock', stamp: 'ProgressClosed' },
  [CANCELLED]: { label: 'Cancelled', color: 'negative', icon: 'cancel', stamp: 'ProgressCancelled' }
}

const CHARGE_LABELS = { freight: 'Freight', commission: 'Commission', handling: 'Handling', other: 'Other' }
export const EXTRA_CHARGE_KEYS = Object.keys(CHARGE_LABELS)

const text = value => String(value ?? '').trim()
const stateKey = value => text(value).toUpperCase()
export const progressOf = row => stateKey(row?.Progress)
export const progressLabel = state => PROGRESS_META[stateKey(state)]?.label || text(state)
export const progressColor = state => PROGRESS_META[stateKey(state)]?.color || 'grey-6'
export const progressIcon = state => PROGRESS_META[stateKey(state)]?.icon || 'help_outline'
export const chargeLabel = key => CHARGE_LABELS[key] || text(key)

export const isActiveRow = row => text(row?.Status) === 'Active'
export const isEditable = row => isActiveRow(row) && EDITABLE_STATES.includes(progressOf(row))
export const isOpen = row => isActiveRow(row) && OPEN_STATES.includes(progressOf(row))
export const isTerminal = row => DONE_STATES.includes(progressOf(row))
export const canApprove = row => isEditable(row)
export const canSend = row => isActiveRow(row) && progressOf(row) === APPROVED
export const canAcknowledge = row => isActiveRow(row) && progressOf(row) === SENT
export const canSupplierConfirm = row => isActiveRow(row) && progressOf(row) === ACKNOWLEDGED
export const canClose = row => isActiveRow(row) && CLOSEABLE_STATES.includes(progressOf(row))
export const canCancel = row => isActiveRow(row) && CANCELABLE_STATES.includes(progressOf(row))
export const canReceive = row => isActiveRow(row) && RECEIVABLE_STATES.includes(progressOf(row))

export function stampOf (row, state = progressOf(row)) {
  if (state === CREATED) return { at: row?.CreatedAt || '', by: row?.Username || row?.CreatedBy || '', comment: '' }
  const prefix = PROGRESS_META[state]?.stamp
  if (!prefix) return { at: '', by: '', comment: '' }
  return { at: row?.[prefix + 'At'] || '', by: row?.[prefix + 'By'] || '', comment: row?.[prefix + 'Comment'] || '' }
}

export function workflowStamps (row) {
  const stamps = Object.entries(PROGRESS_META).map(([state, { label, color, icon }]) => ({
    state, label, color, icon, ...stampOf(row, state)
  }))
  return stamps.filter(stamp => stamp.at)
}

export const settledAt = row => stampOf(row).at || row?.UpdatedAt || row?.CreatedAt || row?.PODate || ''
export const daysToDelivery = row => daysFromToday(row?.ExpectedDeliveryDate)

export function isDueWithin (row, limit = 7) {
  const days = daysToDelivery(row)
  return isOpen(row) && Number.isFinite(days) && days <= limit
}

export function appendInternalNote (existing, note, actorName, now = new Date()) {
  const log = String(existing ?? '')
  const message = text(note)
  if (!message) return log
  const entry = '-- ' + toDateTime24(now) + ' By ' + text(actorName) + '--\n' + message
  return log.trim() ? log + '\n' + entry : entry
}
