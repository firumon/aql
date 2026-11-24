import { daysFromToday, parseAnyDate } from 'src/utils/dateHelpers'
import { humanizeString } from 'src/utils/appHelpers'
import { sortByDate } from 'src/utils/sortHelpers'

export { sortByDate }

export const RECEIVED = 'RECEIVED'
export const VERIFIED = 'VERIFIED'
export const SELECTED = 'SELECTED'
export const PO_GENERATED = 'PO_GENERATED'
export const CLOSED = 'CLOSED'
export const REJECTED = 'REJECTED'
export const CANCELLED = 'CANCELLED'

export const PROGRESS_META = {
  [RECEIVED]: { label: 'Received', color: 'warning', icon: 'mark_email_read' },
  [VERIFIED]: { label: 'Verified', color: 'positive', icon: 'verified' },
  [SELECTED]: { label: 'Selected', color: 'primary', icon: 'how_to_reg' },
  [PO_GENERATED]: { label: 'PO Generated', color: 'teal', icon: 'receipt_long' },
  [CLOSED]: { label: 'Closed', color: 'grey-7', icon: 'lock' },
  [REJECTED]: { label: 'Rejected', color: 'negative', icon: 'block' },
  [CANCELLED]: { label: 'Cancelled', color: 'negative', icon: 'cancel' }
}

export const WORKFLOW_STATES = Object.keys(PROGRESS_META)
export const TERMINAL_STATES = [PO_GENERATED, CLOSED, REJECTED, CANCELLED]
export const IN_FLIGHT_STATES = [RECEIVED, VERIFIED, SELECTED]
export const FALLBACK_META = { label: '—', color: 'grey-6', icon: 'help_outline' }
export const PROGRESS_COLORS = Object.fromEntries(WORKFLOW_STATES.map(state => [state, PROGRESS_META[state].color]))
export const PROGRESS_ICONS = Object.fromEntries(WORKFLOW_STATES.map(state => [state, PROGRESS_META[state].icon]))
export const PROGRESS_LABELS = Object.fromEntries(WORKFLOW_STATES.map(state => [state, PROGRESS_META[state].label]))

const YES_NO = ['Yes', 'No']
const WITH_PARTIAL = [...YES_NO, 'Partial']

export const HEADER_FULFILLMENT_OPTIONS = {
  ItemFulfillment: YES_NO, QuantityFulfillment: YES_NO,
  DeliveryFulfillment: WITH_PARTIAL, QualityFulfillment: WITH_PARTIAL
}
export const ITEM_FULFILLMENT_OPTIONS = { QualityFulfillment: ['LOW', 'SAME', 'HIGH'], DeliveryFulfillment: YES_NO }
export const EXTRA_CHARGE_KEYS = ['freight', 'commission', 'handling', 'other']
export const EXTRA_CHARGE_LABELS = Object.fromEntries(EXTRA_CHARGE_KEYS.map(key => [key, humanizeString(key)]))

export const PROGRESS_STAMP_PREFIX = {
  [VERIFIED]: 'ProgressVerified', [SELECTED]: 'ProgressSelected',
  [REJECTED]: 'ProgressRejected', [CANCELLED]: 'ProgressCancelled', [CLOSED]: 'ProgressClosed'
}
export const WORKFLOW_STAMPS = Object.entries(PROGRESS_STAMP_PREFIX)
  .map(([state, prefix]) => ({ state, prefix, title: PROGRESS_LABELS[state] }))

export const QUOTATION_ACTIONS = {
  Verify: { from: RECEIVED, to: VERIFIED, comment: 'optional' },
  Reject: { from: [RECEIVED, VERIFIED], to: REJECTED, comment: 'required' },
  Cancel: { from: RECEIVED, to: CANCELLED, comment: 'required' },
  Select: { from: VERIFIED, to: SELECTED },
  Deselect: { from: SELECTED, to: VERIFIED },
  Close: { from: IN_FLIGHT_STATES, to: CLOSED, comment: 'optional' }
}

const text = value => String(value ?? '').trim()

export const progressOf = row => text(row?.Progress).toUpperCase()
export const progressColor = state => PROGRESS_COLORS[text(state).toUpperCase()] || FALLBACK_META.color
export const progressIcon = state => PROGRESS_ICONS[text(state).toUpperCase()] || FALLBACK_META.icon
export const progressLabel = state => PROGRESS_LABELS[text(state).toUpperCase()] || text(state) || FALLBACK_META.label
export const chargeLabel = key => EXTRA_CHARGE_LABELS[text(key)] || text(key)
export const isReceived = row => progressOf(row) === RECEIVED
export const isVerified = row => progressOf(row) === VERIFIED
export const isRejected = row => progressOf(row) === REJECTED
export const isTerminal = row => TERMINAL_STATES.includes(progressOf(row))
export const isActiveRow = row => !!row && text(row.Status || 'Active') === 'Active'
export const isEditable = row => isActiveRow(row) && isReceived(row)
export const isPoEligible = row => isActiveRow(row) && progressOf(row) === SELECTED
export const allowsPartialPo = row => ['YES', 'TRUE', '1'].includes(text(row?.PartialQuoting ?? row?.AllowPartialPO).toUpperCase())
export const isDeclined = row => text(row?.ResponseType).toUpperCase() === 'DECLINED'
export const isFullyFulfilledQuote = row => row?.ItemFulfillment === 'Yes' && row.QuantityFulfillment === 'Yes' &&
  row.DeliveryFulfillment === 'Yes' && row.QualityFulfillment === 'Yes'
export const isItemAvoided = item => text(item?.Avoided).toUpperCase() === 'YES'

export const canQuotationAction = (row, action) => {
  if (!isActiveRow(row) || !Object.hasOwn(QUOTATION_ACTIONS, action)) return false
  const { from } = QUOTATION_ACTIONS[action]
  const progress = progressOf(row)
  return Array.isArray(from) ? from.includes(progress) : progress === from
}

export const canReject = row => canQuotationAction(row, 'Reject')

export const quotationActionsOf = row => Object.keys(QUOTATION_ACTIONS)
  .filter(action => canQuotationAction(row, action))
  .map(action => ({
    action, column: 'Progress', columnValue: QUOTATION_ACTIONS[action].to,
    comment: QUOTATION_ACTIONS[action].comment || '', confirm: !QUOTATION_ACTIONS[action].comment
  }))

export const stampOf = (row, prefix) => ({
  at: prefix ? text(row?.[`${prefix}At`]) : '', by: prefix ? text(row?.[`${prefix}By`]) : '',
  comment: prefix ? text(row?.[`${prefix}Comment`]) : ''
})
export const settledAt = row => stampOf(row, PROGRESS_STAMP_PREFIX[progressOf(row)]).at || row?.Date || row?.CreatedAt || ''
export const daysSince = value => -daysFromToday(value)
export const daysToExpiry = row => daysFromToday(row?.ValidUntilDate)
export const isExpired = row => daysToExpiry(row) < 0

export const isNearlyExpiring = (row, withinDays = 7) => {
  const days = daysToExpiry(row)
  return days >= 0 && days <= withinDays
}

export const workflowStamps = row => sortByDate(WORKFLOW_STAMPS.map(({ state, prefix, title }) => {
  const stamp = stampOf(row, prefix)
  return {
    ...stamp, state, title, label: title, color: progressColor(state), icon: progressIcon(state), timestamp: parseAnyDate(stamp.at)
  }
}).filter(event => event.at || event.by || event.comment), 'timestamp')

export function useSupplierQuotationProgress () {
  return {
    WORKFLOW_STATES, TERMINAL_STATES, IN_FLIGHT_STATES, PROGRESS_META, WORKFLOW_STAMPS, PROGRESS_STAMP_PREFIX,
    HEADER_FULFILLMENT_OPTIONS, ITEM_FULFILLMENT_OPTIONS, EXTRA_CHARGE_KEYS, QUOTATION_ACTIONS,
    progressOf, progressColor, progressIcon, progressLabel, chargeLabel, isReceived, isVerified, isRejected, isTerminal,
    isFullyFulfilledQuote, isItemAvoided,
    isActiveRow, isEditable, isPoEligible, allowsPartialPo, isDeclined, canReject, canQuotationAction, quotationActionsOf,
    stampOf, settledAt, daysSince, daysToExpiry, isExpired, isNearlyExpiring, workflowStamps, sortByDate
  }
}
