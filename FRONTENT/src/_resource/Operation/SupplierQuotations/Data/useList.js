/**
 * Prepares the Supplier Quotations ListViews from quote rows and the Index pulse.
 * Reads Status, Progress, Date, CreatedAt, ValidUntilDate, Currency, TotalAmount, fulfillment fields and workflow stamps.
 * Received: active received quotes.
 * Verified: active verified quotes.
 * Selected: active selected quotes.
 * POGenerated: active quotes with a purchase order.
 * ExpiringSoon: in-flight direct quotes and quotes on running RFQs ending within seven days.
 * ExpiredWithoutDecision: expired received direct quotes and quotes on running RFQs.
 * Done: closed, rejected and cancelled quotes, newest first by settled date.
 * AllFulfilledQuotes: active quotes with all four fulfillment fields set to Yes, excluding cancelled quotes.
 * RunningItems: request totals and best unit prices by SKU.
 * UnquotedItems: running RFQ lines with no quotes yet.
 * ShortQuantityItems: running RFQ lines with only short quotes.
 */
import { decorateRow } from 'src/utils/appHelpers'
import { parseAnyDate } from 'src/utils/dateHelpers'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { useSupplierQuotationPulse } from './useSupplierQuotationPulse'
import { normalizeNumber } from '../composables/useSupplierQuotationTotals'
import {
  RECEIVED, VERIFIED, SELECTED, PO_GENERATED, CLOSED, REJECTED, CANCELLED, IN_FLIGHT_STATES, PROGRESS_STAMP_PREFIX,
  daysToExpiry, isActiveRow, isFullyFulfilledQuote, progressLabel, progressOf, settledAt, sortByDate, stampOf
} from '../composables/useSupplierQuotationProgress'

const DONE_STATES = [CLOSED, REJECTED, CANCELLED]

function displayDate (value) {
  const date = parseAnyDate(value)
  return date ? date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : ''
}

function progressRows (rows, ...states) {
  const activeRows = (Array.isArray(rows) ? rows : [])
    .filter(row => isActiveRow(row) && row.Status === 'Active' && states.includes(progressOf(row)))
  return present(activeRows, IN_FLIGHT_STATES.includes(states[0]) ? 'asc' : 'desc')
}

function present (rows, direction = 'asc') {
  const { _C } = useCurrencyResource()
  return sortByDate(rows, settledAt, direction).map(row => {
    const progress = progressOf(row)
    const days = daysToExpiry(row)
    const displayExpiryLabel = !Number.isFinite(days) ? '' : days < 0 ? 'Expired' : days === 0 ? 'Expires today' : `Expires in ${days}d`
    const displayFulfillmentSummary = !row.RFQCode ? 'Direct Quotation' : [
      ['Items', row.ItemFulfillment], ['Qty', row.QuantityFulfillment],
      ['Delivery', row.DeliveryFulfillment], ['Quality', row.QualityFulfillment]
    ].map(([label, value]) => `${({ Yes: '✅', No: '❌', Partial: '⚠️' })[value] || '—'} ${label}`).join(', ')
    const prefix = DONE_STATES.includes(progress) ? PROGRESS_STAMP_PREFIX[progress] : null
    const stamp = stampOf(row, prefix)
    return decorateRow(row, {
      displayProgressLabel: progressLabel(progress),
      displaySourceCode: row.RFQCode || row.Code,
      displayQuotationDate: displayDate(row.Date || row.CreatedAt),
      displayQuotedTotal: (!row.RFQCode || (row.ItemFulfillment === 'Yes' && row.QuantityFulfillment === 'Yes'))
        ? _C(normalizeNumber(row.TotalAmount), true, row.Currency, row.Currency) : '',
      displayExpiryLabel,
      displayFulfillmentSummary,
      displaySettledDate: prefix ? displayDate(stamp.at || settledAt(row)) : '',
      displaySettledBy: stamp.by,
      displaySettledComment: stamp.comment
    })
  })
}

export default {
  Received: rows => progressRows(rows, RECEIVED),
  Verified: rows => progressRows(rows, VERIFIED),
  Selected: rows => progressRows(rows, SELECTED),
  POGenerated: rows => progressRows(rows, PO_GENERATED),
  ExpiringSoon: () => present(useSupplierQuotationPulse().value.nearlyExpiringRows),
  ExpiredWithoutDecision: () => present(useSupplierQuotationPulse().value.expiredWithoutDecisionRows),
  Done: rows => progressRows(rows, ...DONE_STATES),
  AllFulfilledQuotes: rows => present(rows.filter(row =>
    row?.Status === 'Active' && progressOf(row) !== CANCELLED && isFullyFulfilledQuote(row)), 'desc'),
  RunningItems: () => useSupplierQuotationPulse().value.runningItems,
  UnquotedItems: () => useSupplierQuotationPulse().value.unquotedItemRows,
  ShortQuantityItems: () => useSupplierQuotationPulse().value.shortQuantityItemRows
}
