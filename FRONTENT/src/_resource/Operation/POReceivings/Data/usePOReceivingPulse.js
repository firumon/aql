/**
 * Work queues and counts for the receiving index.
 * Reads POReceivings progress, dates and item links, POReceivingItems type, resolution, progress and quantity,
 * and PurchaseOrders delivery dates and PurchaseOrderItems ordered quantities.
 * open, drafts, pendingSettlement, done: receiving headers by work stage.
 * pendingPOItems, overdueOrders: order lines with a balance and the overdue order codes.
 * awaitingGRN, awaitingStock, pendingReturns: item rows that still need work.
 * pendingNotStarted, pendingPartial, grnQuantity, stockQuantity, returnCount, disposeCount: card values.
 * pipeline: counts from draft through completion. No controls.
 */
import { computed } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { decorateRow } from 'src/utils/appHelpers'
import { daysFromToday } from 'src/utils/dateHelpers'
import {
  progressLabel as orderLabel, progressColor as orderColor
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderProgress'
import { normalizeNumber } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderTotals'
import { usePOReceivingResource } from '../composables/usePOReceivingResource'
import {
  DRAFT, CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED, RETURN, DISPOSE,
  canSettleItem, progressOf, settledAt, SETTLEMENT_ACTIONS
} from '../composables/usePOReceivingProgress'

const PIPELINE = [DRAFT, CONFIRMED, IN_PROGRESS, COMPLETED]
const sumQuantity = rows => rows.reduce((sum, row) => sum + normalizeNumber(row.Quantity), 0)

export default function usePOReceivingPulse () {
  const recordSource = useRecord()
  return recordSource.remember('usePOReceivingPulse', () => {
    const source = usePOReceivingResource()
    return computed(() => {
      const { MarkGRNGenerated, MarkStocked, MarkReturned, MarkDisposed } = SETTLEMENT_ACTIONS
      const drafts = [], open = [], done = [], awaitingGRN = [], awaitingStock = [], pendingReturns = []
      const pipeline = Object.fromEntries(PIPELINE.map(state => [state, 0]))
      let returnCount = 0
      let disposeCount = 0
      for (const row of source.activeReceivings.value) {
        const state = progressOf(row)
        if (Object.hasOwn(pipeline, state)) pipeline[state]++
        if ([DRAFT, CONFIRMED, IN_PROGRESS].includes(state)) open.push(row)
        if (state === DRAFT) drafts.push(row)
        if ([COMPLETED, CANCELLED].includes(state)) done.push(row)
      }
      for (const row of source.settlementReceivings.value) {
        const details = {
          PurchaseOrderCode: row.PurchaseOrderCode, $supplier: row.$supplier,
          $warehouse: row.$warehouse || (row.WarehouseCode ? { Name: source.warehouseName(row.WarehouseCode) } : null)
        }
        for (const item of source.itemsOf(row.Code)) {
          if (canSettleItem(item, MarkGRNGenerated)) awaitingGRN.push(decorateRow(item, details))
          else if (canSettleItem(item, MarkStocked) && progressOf(item) === IN_PROGRESS) {
            awaitingStock.push(decorateRow(item, details))
          } else if (canSettleItem(item, MarkReturned) || canSettleItem(item, MarkDisposed)) {
            pendingReturns.push(decorateRow(item, details))
            if (item.Resolution === RETURN) returnCount++
            if (item.Resolution === DISPOSE) disposeCount++
          }
        }
      }
      const pendingPOItems = []
      const overdueOrders = new Set()
      let pendingNotStarted = 0
      let pendingPartial = 0
      for (const order of source.receivableOrders.value) {
        const overdue = daysFromToday(order.ExpectedDeliveryDate) < 0
        for (const line of source.orderItemsOf(order.Code)) {
          const balance = source.balanceOf(line)
          if (balance.remaining <= 0) continue
          if (balance.priorAccepted > 0) pendingPartial++
          else pendingNotStarted++
          if (overdue) overdueOrders.add(order.Code)
          pendingPOItems.push(decorateRow(line, {
            inspectionBalance: balance, overdue, displayOrderProgressLabel: orderLabel(order.Progress),
            displayOrderProgressColor: orderColor(order.Progress), $supplier: order.$supplier
          }))
        }
      }
      return {
        drafts, open, done: done.sort((a, b) => settledAt(b).localeCompare(settledAt(a))),
        pendingSettlement: source.settlementReceivings.value,
        pendingPOItems, overdueOrders, awaitingGRN, awaitingStock, pendingReturns, pipeline,
        pendingNotStarted, pendingPartial, grnQuantity: sumQuantity(awaitingGRN), stockQuantity: sumQuantity(awaitingStock),
        returnCount, disposeCount
      }
    })
  })
}
