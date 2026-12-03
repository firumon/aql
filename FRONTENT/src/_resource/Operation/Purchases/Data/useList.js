/**
 * ListViews row formatters for all 6 operational Purchases tabs.
 * Matches GAS/syncAppResources.gs Purchases.ListViews display fields 1:1.
 * Reads purchase dates and progress, live stock and payment values, and SKU names and units.
 * OpenPurchases: draft and confirmed purchases with a total and status summary.
 * Drafts: draft purchases with a total.
 * PendingStock: confirmed purchases with stock left to post.
 * PendingPayment: confirmed purchases with a balance due.
 * Done: completed and cancelled purchases with their last workflow stamp.
 * PendingStockItems: item names, units, and quantities left to post.
 */
import { decorateRow } from 'src/utils/appHelpers'
import { toDateOnly, toDateTime24 } from 'src/utils/dateHelpers'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { usePurchaseResource } from '../composables/usePurchaseResource'
import {
  PURCHASE_PROGRESS,
  PURCHASE_ITEM_PROGRESS,
  progressLabel,
  stockStatusLabel,
  paymentStatusLabel,
  itemProgressLabel
} from '../composables/usePurchaseProgress'
import usePurchasePulse from './usePurchasePulse'

const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

const norm = (v) => String(v || '').trim().toUpperCase()

const formatMoney = (amount, currencyCode) => {
  const { formatCurrency } = useCurrencyResource()
  return formatCurrency ? formatCurrency(amount, currencyCode) : `${currencyCode ? `${currencyCode} ` : ''}${num(amount).toFixed(2)}`
}

const fromPulse = (key, display) => () => {
  const source = usePurchaseResource()
  const pulse = usePurchasePulse().value
  return (pulse[key] || []).map((row) => decorateRow(row, display(row, source)))
}

const baseFields = (row, source) => ({
  displaySupplierName: source.displaySupplierName(row),
  displayDate: toDateOnly(row.Date)
})

const settledStampOf = (row) => {
  const p = norm(row?.Progress)
  if (p === PURCHASE_PROGRESS.COMPLETED) {
    return {
      by: row.ProgressCompletedBy || '',
      at: row.ProgressCompletedAt || row.UpdatedAt || '',
      comment: row.ProgressCompletedComment || ''
    }
  }
  return {
    by: row.ProgressCancelledBy || '',
    at: row.ProgressCancelledAt || row.UpdatedAt || '',
    comment: row.ProgressCancelledComment || ''
  }
}

export default {
  OpenPurchases: fromPulse('openPurchases', (row, source) => ({
    ...baseFields(row, source),
    displayTotalAmount: formatMoney(source.totalAmountOf(row), row.Currency),
    displayProgressSummary: `${progressLabel(row.Progress)} · ${stockStatusLabel(source.stockStatusOf(row.Code))} · ${paymentStatusLabel(source.paymentStatusOf(row))}`
  })),
  Drafts: fromPulse('drafts', (row, source) => ({
    ...baseFields(row, source),
    displayTotalAmount: formatMoney(source.totalAmountOf(row), row.Currency)
  })),
  PendingStock: fromPulse('pendingStock', (row, source) => {
    const allItems = source.itemsOf(row.Code).filter(item => norm(item.Progress) !== PURCHASE_ITEM_PROGRESS.CANCELLED)
    const stockedCount = allItems.filter((i) => norm(i.Progress) === PURCHASE_ITEM_PROGRESS.STOCKED).length
    return {
      ...baseFields(row, source),
      displayStockRatio: `${stockedCount}/${allItems.length} items`,
      displayStockStatus: stockStatusLabel(source.stockStatusOf(row.Code))
    }
  }),
  PendingPayment: fromPulse('pendingPayment', (row, source) => ({
    ...baseFields(row, source),
    displayBalanceDue: formatMoney(source.balanceDueOf(row), row.Currency),
    displayPaymentStatus: paymentStatusLabel(source.paymentStatusOf(row))
  })),
  Done: fromPulse('done', (row, source) => {
    const { by, at, comment } = settledStampOf(row)
    return {
      ...baseFields(row, source),
      displaySettledBy: by,
      displaySettledDate: toDateTime24(at),
      displayProgressLabel: progressLabel(row.Progress),
      displaySettledComment: comment
    }
  }),
  PendingStockItems: fromPulse('pendingStockItems', (row, source) => {
    const qty = Math.max(0, num(row.Quantity))
    const stocked = Math.max(0, num(row.StockedQuantity))
    const remaining = Math.max(0, num(row.remainingQty ?? (qty - stocked)))
    const uom = source.skuUom(row.SKU)
    return {
      displayItemName: source.skuName(row.SKU),
      PurchaseCode: row.PurchaseCode,
      displaySupplierName: source.displaySupplierName(row),
      displayStockBreakdown: `${stocked}/${qty}${uom ? ` ${uom}` : ''}`,
      displayRemainingQty: `${remaining}${uom ? ` ${uom}` : ''}`,
      displayItemStockState: itemProgressLabel(row.itemStockState || row.Progress)
    }
  })
}
