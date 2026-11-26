/**
 * Supplies the eight Purchase Orders ListViews and the display values used by their sheet templates.
 * Reads PurchaseOrders Code, PODate, Status, Progress, ExpectedDeliveryDate, Currency, TotalAmount and progress stamps.
 * Uses pulse rows for quote and item alerts, and joins product names through SKUs.
 * OpenOrders: active open orders.
 * PendingApproval: active created orders.
 * ReadyToSend: active approved orders.
 * AwaitingItems: active sent, acknowledged or supplier-confirmed orders.
 * DueIn7Days: active open orders due within seven days, including overdue orders.
 * Done: active closed and cancelled orders, newest settled first.
 * UnorderedItems: accepted quote lines without an active open order line.
 * QtyDiscrepancy: active open order lines with different quoted and ordered quantities.
 * displayDueColor: color of the due or overdue label.
 * displayDueLabel: number of days until or past delivery.
 * displayItemName: name from the SKU, with the SKU code as a fallback.
 * displayOrderTotal: total in the order's currency.
 * displayPODate: order date.
 * displayProgressColor: color of the current order state.
 * displayProgressLabel: name of the current order state.
 * displayQtyRatio: ordered / quoted quantity with the unit.
 * displayQuotedQty: quoted quantity with the unit.
 * displaySettledBy: person who closed or cancelled the order.
 * displaySettledComment: reason or remark from close or cancel.
 * displaySettledDate: date the order was closed or cancelled.
 * No controls. The sheet sets tab access and row display.
 */
import { decorateRow } from 'src/utils/appHelpers'
import { parseAnyDate } from 'src/utils/dateHelpers'
import { sortByDate } from 'src/utils/sortHelpers'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import {
  APPROVED, CREATED, AWAITING_STATES, isActiveRow, isOpen, isTerminal, daysToDelivery,
  progressOf, progressLabel, progressColor, settledAt, stampOf
} from '../composables/usePurchaseOrderProgress'
import { normalizeNumber } from '../composables/usePurchaseOrderTotals'
import { usePurchaseOrderPulse } from './usePurchaseOrderPulse'

function displayDate (value) {
  const date = parseAnyDate(value)
  return date ? date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : ''
}

function dueDisplay (row) {
  const days = daysToDelivery(row)
  if (!Number.isFinite(days)) return { displayDueLabel: '', displayDueColor: 'grey-6' }
  if (days < 0) return { displayDueLabel: 'Overdue by ' + -days + 'd', displayDueColor: 'negative' }
  return { displayDueLabel: days ? 'Due in ' + days + 'd' : 'Due today', displayDueColor: 'warning' }
}

function displayOrders (rows) {
  const { _C } = useCurrencyResource()
  return rows.map(row => {
    const state = progressOf(row)
    const stamp = isTerminal(row) ? stampOf(row) : null
    return decorateRow(row, {
      $supplier: row.$supplier,
      displayPODate: displayDate(row.PODate || row.CreatedAt),
      displayProgressLabel: progressLabel(state),
      displayProgressColor: progressColor(state),
      displayOrderTotal: _C(normalizeNumber(row.TotalAmount), true, row.Currency, row.Currency),
      displaySettledBy: stamp?.by || '',
      displaySettledComment: stamp?.comment || '',
      displaySettledDate: stamp ? displayDate(settledAt(row)) : '',
      ...dueDisplay(row)
    })
  })
}

function displayAlerts (rows, compare = false) {
  const { skuLabelOf, skuLabelText } = useSkuResource()
  return rows.map(row => {
    const label = skuLabelOf(row.SKU)
    const uom = row.UOM || label.uom
    const quoted = [row.QuotedQty, uom].filter(value => value || value === 0).join(' ')
    return decorateRow(row, {
      displayItemName: skuLabelText(row.SKU),
      ...(compare ? { displayQtyRatio: row.OrderedQty + ' / ' + quoted } : { displayQuotedQty: quoted })
    })
  })
}

export default {
  OpenOrders: rows => displayOrders(rows.filter(isOpen)),
  PendingApproval: rows => displayOrders(rows.filter(row => isActiveRow(row) && progressOf(row) === CREATED)),
  ReadyToSend: rows => displayOrders(rows.filter(row => isActiveRow(row) && progressOf(row) === APPROVED)),
  AwaitingItems: rows => displayOrders(rows.filter(row => isActiveRow(row) && AWAITING_STATES.includes(progressOf(row)))),
  DueIn7Days: () => displayOrders(usePurchaseOrderPulse().value.deliveryWatch.dueIn7DaysRows),
  Done: rows => displayOrders(sortByDate(rows.filter(row => isActiveRow(row) && isTerminal(row)), settledAt, 'desc')),
  UnorderedItems: () => displayAlerts(usePurchaseOrderPulse().value.quotationCoverage.unorderedItemRows),
  QtyDiscrepancy: () => displayAlerts(usePurchaseOrderPulse().value.quotationCoverage.qtyDiscrepancyRows, true)
}
