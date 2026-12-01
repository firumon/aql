/**
 * Rows for the eight receiving work tabs. Uses usePOReceivingPulse and SKU labels.
 * OpenReceivings and PendingSettlement: date, progress label and color, settled ratio.
 * Drafts: date and item count.
 * Done: date, settled user, date and comment, progress label.
 * PendingPOItems: SKU name, balance, remaining quantity and receipt state with color.
 * AwaitingGRN and AwaitingStock: SKU name and quantity.
 * PendingReturns: SKU name, quantity and resolution with color.
 * No controls. The saved view settings supply search, permissions, and click targets.
 */
import { decorateRow } from 'src/utils/appHelpers'
import { toDateOnly, toDateTime24 } from 'src/utils/dateHelpers'
import { usePOReceivingResource } from '../composables/usePOReceivingResource'
import { balanceCaption, receivingItemSummary } from '../composables/usePOReceivingInspection'
import { progressLabel, progressColor, resolutionLabel, resolutionColor, settledStamp } from '../composables/usePOReceivingProgress'
import usePOReceivingPulse from './usePOReceivingPulse'

const fromPulse = (key, display) => () => {
  const source = usePOReceivingResource()
  return usePOReceivingPulse().value[key].map(row => decorateRow(row, display(row, source)))
}

const dateOf = row => toDateOnly(row.Date)
const withQuantity = (row, source) => ({
  displayItemName: source.skuName(row.SKU), displayQuantity: [row.Quantity, row.UOM].filter(Boolean).join(' ')
})
const open = (row, source) => {
  const { count, settled } = receivingItemSummary(source.itemsOf(row.Code))
  return {
    displayDate: dateOf(row), displayProgressLabel: progressLabel(row.Progress),
    displayProgressColor: progressColor(row.Progress), displaySettledRatio: `${settled}/${count} settled`
  }
}

export default {
  OpenReceivings: fromPulse('open', open),
  Drafts: fromPulse('drafts', (row, source) => ({
    displayDate: dateOf(row), displayItemCount: source.itemsOf(row.Code).length
  })),
  PendingSettlement: fromPulse('pendingSettlement', open),
  Done: fromPulse('done', row => {
    const { by, at, comment } = settledStamp(row)
    return {
      displayDate: dateOf(row), displaySettledBy: by, displaySettledDate: toDateTime24(at),
      displayProgressLabel: progressLabel(row.Progress), displaySettledComment: comment
    }
  }),
  PendingPOItems: fromPulse('pendingPOItems', (row, source) => {
    const { inspectionBalance, overdue } = row
    const partial = inspectionBalance.priorAccepted > 0
    return {
      displayItemName: source.skuName(row.SKU), displayBalance: balanceCaption(inspectionBalance),
      displayRemainingQty: [inspectionBalance.remaining, row.UOM].filter(Boolean).join(' '),
      displayReceiptState: overdue ? 'Overdue' : partial ? 'Partial' : 'Not Received',
      displayReceiptStateColor: overdue ? 'negative' : partial ? 'orange-9' : 'grey-7'
    }
  }),
  AwaitingGRN: fromPulse('awaitingGRN', withQuantity),
  AwaitingStock: fromPulse('awaitingStock', withQuantity),
  PendingReturns: fromPulse('pendingReturns', (row, source) => ({
    ...withQuantity(row, source), displayResolutionLabel: resolutionLabel(row.Resolution),
    displayResolutionColor: resolutionColor(row.Resolution)
  }))
}
