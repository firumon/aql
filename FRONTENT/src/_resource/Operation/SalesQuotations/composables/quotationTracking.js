export const SALES_QUOTATIONS = 'SalesQuotations'
export const SALES_REQUESTS = 'SalesRequests'
export const SALES_REQUEST_ITEMS = 'SalesRequestItems'
export const SALES_QUOTATION_ITEMS = 'SalesQuotationItems'

export const QUOTE_PROGRESS = Object.freeze({
  DRAFT: 'DRAFT',
  SENT: 'SENT',
  ACCEPTED: 'ACCEPTED',
  DECLINED: 'DECLINED',
  SUPERSEDED: 'SUPERSEDED',
  CANCELLED: 'CANCELLED'
})

const active = (row) => row && String(row.Status || 'Active').toLowerCase() === 'active'
const numericQuantity = (value) => Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0)
const sameUnit = (a, b) => Boolean(a?.UOM && b?.UOM && a.UOM === b.UOM)

export function quoteCoverage (request, requestItems, quote, quotationItems) {
  if (!active(request) || !active(quote) || !request.Code || quote.SalesRequestCode !== request.Code ||
      quote.CustomerCode !== request.CustomerCode) return []

  const offeredByLine = new Map()
  for (const item of quotationItems) {
    if (!active(item) || item.SalesQuotationCode !== quote.Code || !item.SalesRequestItemCode) continue
    const current = offeredByLine.get(item.SalesRequestItemCode) || []
    current.push(item)
    offeredByLine.set(item.SalesRequestItemCode, current)
  }

  return requestItems.filter(item => active(item) && item.SalesRequestCode === request.Code).map(item => {
    const related = offeredByLine.get(item.Code) || []
    const comparable = related.filter(offer => sameUnit(item, offer) && (!item.SKU || item.SKU === offer.SKU))
    const requested = numericQuantity(item.RequestedQuantity)
    const quoted = comparable.reduce((total, offer) => total + numericQuantity(offer.Quantity), 0)
    return {
      code: item.Code,
      requested,
      quoted,
      remaining: Math.max(0, requested - quoted),
      alternatives: related.filter(offer => !comparable.includes(offer))
    }
  })
}

export function quotationQueues (quotes) {
  const available = quotes.filter(active)
  return {
    drafts: available.filter(row => row.Progress === QUOTE_PROGRESS.DRAFT && row.ApprovalStatus !== 'PENDING'),
    approval: available.filter(row => row.Progress === QUOTE_PROGRESS.DRAFT && row.ApprovalStatus === 'PENDING'),
    awaitingCustomer: available.filter(row => row.Progress === QUOTE_PROGRESS.SENT)
  }
}
