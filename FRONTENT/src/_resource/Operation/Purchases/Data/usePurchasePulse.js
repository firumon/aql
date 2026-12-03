/**
 * Operational pulse, KPIs, and filtered row sets for the Purchases index.
 * Reads purchase dates, amounts, and progress, plus item quantities and payment amounts via usePurchaseResource().
 * PurchaseSpendWatch: thisMonthPurchases (amount, count) and totalBalanceDue (amount, count).
 * PurchaseFulfillmentWatch: draftCount, pendingStockCount (pending/partial), pendingStockQty (qty, itemLineCount), pendingPaymentCount (unpaid/partial).
 * PurchasePipeline: Draft -> Confirmed counts only.
 * Tab row sets: openPurchases, drafts, pendingStock, pendingPayment, done, pendingStockItems.
 */
import { computed } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { decorateRow } from 'src/utils/appHelpers'
import { startOfMonth, endOfMonth, parseAnyDate } from 'src/utils/dateHelpers'
import {
  PURCHASE_PROGRESS,
  STOCK_STATUS,
  PAYMENT_STATUS,
  PURCHASE_ITEM_PROGRESS,
  deriveItemStockProgress
} from '../composables/usePurchaseProgress'
import { usePurchaseResource } from '../composables/usePurchaseResource'

const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

const norm = (v) => String(v || '').trim().toUpperCase()

const settledAtOf = (row) => {
  const p = norm(row?.Progress)
  if (p === PURCHASE_PROGRESS.COMPLETED) return String(row.ProgressCompletedAt || row.UpdatedAt || '')
  if (p === PURCHASE_PROGRESS.CANCELLED) return String(row.ProgressCancelledAt || row.UpdatedAt || '')
  return String(row?.UpdatedAt || '')
}

export default function usePurchasePulse () {
  const recordSource = useRecord()
  const source = usePurchaseResource()
  return recordSource.remember('usePurchasePulse', () => {
    return computed(() => {
      const purchases = source.activePurchases.value

      const now = new Date()
      const monthStart = startOfMonth(now)
      const monthEnd = endOfMonth(now)

      const openPurchases = []
      const drafts = []
      const pendingStock = []
      const pendingPayment = []
      const done = []
      const pendingStockItems = []

      let thisMonthAmount = 0
      let thisMonthCount = 0
      let totalBalanceDueAmount = 0
      let totalBalanceDueCount = 0

      let draftCount = 0
      let pendingStockCount = 0
      let pendingStockPending = 0
      let pendingStockPartial = 0
      let pendingStockQty = 0
      let pendingStockItemLineCount = 0

      let pendingPaymentCount = 0
      let pendingPaymentUnpaid = 0
      let pendingPaymentPartial = 0

      const confirmedByCode = new Map()

      for (const row of purchases) {
        const progress = norm(row.Progress)

        if (progress === PURCHASE_PROGRESS.DRAFT) {
          drafts.push(row)
          openPurchases.push(row)
          draftCount++
        } else if (progress === PURCHASE_PROGRESS.CONFIRMED) {
          const stockStatus = source.stockStatusOf(row.Code)
          const paymentStatus = source.paymentStatusOf(row)
          openPurchases.push(row)
          confirmedByCode.set(String(row.Code || '').trim(), row)

          if (stockStatus !== STOCK_STATUS.STOCKED) {
            pendingStock.push(row)
            pendingStockCount++
            if (stockStatus === STOCK_STATUS.PARTIAL) pendingStockPartial++
            else pendingStockPending++
          }

          if (paymentStatus !== PAYMENT_STATUS.PAID) {
            pendingPayment.push(row)
            pendingPaymentCount++
            if (paymentStatus === PAYMENT_STATUS.PARTIAL) pendingPaymentPartial++
            else pendingPaymentUnpaid++

            const due = source.balanceDueOf(row)
            totalBalanceDueAmount += due
            totalBalanceDueCount++
          }
        } else if (progress === PURCHASE_PROGRESS.COMPLETED || progress === PURCHASE_PROGRESS.CANCELLED) {
          done.push(row)
        }

        if (progress === PURCHASE_PROGRESS.CONFIRMED || progress === PURCHASE_PROGRESS.COMPLETED) {
          const dt = parseAnyDate(row.Date || row.CreatedAt)
          if (dt && dt >= monthStart && dt <= monthEnd) {
            thisMonthAmount += source.totalAmountOf(row)
            thisMonthCount++
          }
        }
      }

      for (const [code, parent] of confirmedByCode.entries()) {
        const pItems = source.itemsOf(code)
        for (const item of pItems) {
          const itemProgress = norm(item.Progress) || deriveItemStockProgress(item.Quantity, item.StockedQuantity)
          if (itemProgress === PURCHASE_ITEM_PROGRESS.CANCELLED || itemProgress === PURCHASE_ITEM_PROGRESS.STOCKED) {
            continue
          }
          const qty = Math.max(0, num(item.Quantity))
          const stocked = Math.max(0, num(item.StockedQuantity))
          const remainingQty = Math.max(0, qty - stocked)
          if (remainingQty <= 0) continue

          pendingStockQty += remainingQty
          pendingStockItemLineCount++

          pendingStockItems.push(decorateRow(item, {
            PurchaseCode: code,
            SupplierCode: parent.SupplierCode,
            SupplierName: parent.SupplierName,
            $supplier: parent.$supplier,
            remainingQty,
            itemStockState: itemProgress
          }))
        }
      }

      done.sort((a, b) => settledAtOf(b).localeCompare(settledAtOf(a)))

      return {
        PurchaseSpendWatch: {
          thisMonthPurchases: { amount: thisMonthAmount, count: thisMonthCount },
          totalBalanceDue: { amount: totalBalanceDueAmount, count: totalBalanceDueCount }
        },
        PurchaseFulfillmentWatch: {
          draftCount,
          pendingStockCount,
          pendingStockBreakdown: { pending: pendingStockPending, partial: pendingStockPartial },
          pendingStockQty,
          pendingStockItemLineCount,
          pendingPaymentCount,
          pendingPaymentBreakdown: { unpaid: pendingPaymentUnpaid, partial: pendingPaymentPartial }
        },
        PurchasePipeline: {
          [PURCHASE_PROGRESS.DRAFT]: draftCount,
          [PURCHASE_PROGRESS.CONFIRMED]: confirmedByCode.size
        },
        openPurchases,
        drafts,
        pendingStock,
        pendingPayment,
        done,
        pendingStockItems
      }
    })
  })
}
