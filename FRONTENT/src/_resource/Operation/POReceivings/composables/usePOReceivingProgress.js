import { parseAnyDate, toDateTime24 } from 'src/utils/dateHelpers'

export const DRAFT = 'DRAFT'
export const CONFIRMED = 'CONFIRMED'
export const IN_PROGRESS = 'IN_PROGRESS'
export const COMPLETED = 'COMPLETED'
export const CANCELLED = 'CANCELLED'
export const PENDING = 'PENDING'

export const ACCEPTED = 'Accepted'
export const REJECTED = 'Rejected'
export const STOCK = 'STOCK'
export const RETURN = 'RETURN'
export const DISPOSE = 'DISPOSE'
export const NONE = 'NONE'

export const PROGRESS_META = {
  [DRAFT]: { label: 'Draft', color: 'grey-7', icon: 'edit_note' },
  [CONFIRMED]: { label: 'Confirmed', color: 'blue', icon: 'check_circle', stamp: 'ProgressConfirmed' },
  [IN_PROGRESS]: { label: 'In Progress', color: 'orange-9', icon: 'inventory_2' },
  [COMPLETED]: { label: 'Completed', color: 'positive', icon: 'task_alt', stamp: 'ProgressCompleted' },
  [CANCELLED]: { label: 'Cancelled', color: 'negative', icon: 'cancel', stamp: 'ProgressCancelled' }
}

export const ITEM_PROGRESS_META = {
  [PENDING]: { label: 'Pending', color: 'grey-7' },
  [IN_PROGRESS]: { ...PROGRESS_META[IN_PROGRESS], stamp: 'ProgressInProgress' },
  [COMPLETED]: PROGRESS_META[COMPLETED],
  [CANCELLED]: PROGRESS_META[CANCELLED]
}

export const RESOLUTION_META = {
  [STOCK]: { label: 'Stock', color: 'positive' },
  [RETURN]: { label: 'Return', color: 'orange-9' },
  [DISPOSE]: { label: 'Dispose', color: 'negative' },
  [NONE]: { label: 'No Action', color: 'grey-7' }
}

export const REJECTION_RESOLUTIONS = [RETURN, DISPOSE, NONE]
export const SETTLEMENT_ACTIONS = {
  MarkGRNGenerated: { type: ACCEPTED, resolution: STOCK, from: [PENDING], to: IN_PROGRESS },
  MarkStocked: { type: ACCEPTED, resolution: STOCK, from: [PENDING, IN_PROGRESS], to: COMPLETED },
  MarkReturned: { type: REJECTED, resolution: RETURN, from: [PENDING], to: COMPLETED },
  MarkDisposed: { type: REJECTED, resolution: DISPOSE, from: [PENDING], to: COMPLETED }
}

const keyOf = value => String(value ?? '').trim().toUpperCase()
export const progressOf = row => keyOf(row?.Progress)
export const progressLabel = state => PROGRESS_META[keyOf(state)]?.label || String(state ?? '')
export const progressColor = state => PROGRESS_META[keyOf(state)]?.color || 'grey-7'
export const progressIcon = state => PROGRESS_META[keyOf(state)]?.icon || 'help_outline'
export const itemProgressLabel = state => ITEM_PROGRESS_META[keyOf(state)]?.label || String(state ?? '')
export const itemProgressColor = state => ITEM_PROGRESS_META[keyOf(state)]?.color || 'grey-7'
export const resolutionLabel = value => RESOLUTION_META[keyOf(value)]?.label || String(value ?? '')
export const resolutionColor = value => RESOLUTION_META[keyOf(value)]?.color || 'grey-7'

export const isActiveRow = row => String(row?.Status ?? '').trim() === 'Active' && row?._action !== 'deactivate'
export const isNonCancelledReceiving = row => isActiveRow(row) && progressOf(row) !== CANCELLED
export const isEditable = row => isActiveRow(row) && progressOf(row) === DRAFT
export const canConfirm = isEditable
export const canSettle = row => isActiveRow(row) && [CONFIRMED, IN_PROGRESS].includes(progressOf(row))
export const canCancel = row => isActiveRow(row) && [DRAFT, CONFIRMED].includes(progressOf(row))
export const isUnsettledItem = row => isActiveRow(row) && [PENDING, IN_PROGRESS].includes(progressOf(row))
export const canSettleItem = (row, rule) => Boolean(rule) && isActiveRow(row) && row.Type === rule.type &&
  row.Resolution === rule.resolution && rule.from.includes(progressOf(row))

export const settlementKey = row => [row?.Type, row?.Resolution, progressOf(row)].join(':')

const stampOf = (row, { stamp }) => ({
  at: row?.[`${stamp}At`] || '',
  by: row?.[`${stamp}By`] || '',
  comment: row?.[`${stamp}Comment`] || ''
})

export function workflowStamps (row) {
  return [CONFIRMED, COMPLETED, CANCELLED]
    .map(state => {
      const meta = PROGRESS_META[state]
      const stamp = stampOf(row, meta)
      return { state, label: meta.label, color: meta.color, icon: meta.icon, ...stamp, time: toDateTime24(stamp.at) }
    })
    .filter(event => event.at)
    .sort((left, right) => Number(parseAnyDate(left.at)) - Number(parseAnyDate(right.at)))
}

export const settledStamp = row => stampOf(row, PROGRESS_META[progressOf(row)] || {})
export const settledAt = row => toDateTime24(settledStamp(row).at || row?.UpdatedAt || row?.CreatedAt || row?.Date)
