import { isMatch } from 'date-fns'
import { resourceRow } from 'src/composables/resources/useResourceConfig'
import { batchRef } from 'src/utils/appHelpers'
import { addDays, toDateOnly } from 'src/utils/dateHelpers'
import { stampFields } from 'src/utils/workflowStamp'
import { isNonCancelledReceiving as receivingBlocksCancel } from 'src/_resource/Operation/POReceivings/composables/usePOReceivingProgress'
import { buildRFQCloseNode, buildRFQReopenNode } from 'src/_resource/Operation/RFQs/composables/useRFQPayload'
import { canClose as canCloseRFQ } from 'src/_resource/Operation/RFQs/composables/useRFQProgress'
import {
  buildProcurementCancelNode, buildProcurementCreateNode, buildProcurementProgressNode, buildProcurementRollbackNode, PROCUREMENT_REF_PATH
} from 'src/_resource/Operation/Procurements/composables/useProcurementPayload'
import {
  PO_ISSUED, QUOTATIONS_RECEIVED, progressOf as procurementProgress
} from 'src/_resource/Operation/Procurements/composables/useProcurementProgress'
import { readRequirementFulfillment } from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationPayload'
import {
  PO_GENERATED, SELECTED, isPoEligible, isActiveRow as isQuoteActive, isItemAvoided, progressOf as quoteProgress
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationProgress'
import {
  RESOURCE_NAME as QUOTATIONS
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationResource'
import { RESOURCE_NAME, ITEMS_RESOURCE } from './usePurchaseOrderResource'
import {
  APPROVED, CREATED, SENT, ACKNOWLEDGED, SUPPLIER_CONFIRMED, CLOSED, CANCELLED, PROGRESS_META,
  appendInternalNote, chargeLabel, parseCodes, progressOf, isActiveRow, isEditable, canApprove, canSend, canAcknowledge,
  canSupplierConfirm, canClose, canCancel
} from './usePurchaseOrderProgress'
import {
  computeTotals, isActiveOrderItem, normalizeNumber, parseExtraChargesBreakup, sumQuotationFinancials
} from './usePurchaseOrderTotals'
import { parsePurchaseOrderRequirements, serializePurchaseOrderRequirements } from './usePurchaseOrderRequirements'

const text = value => String(value ?? '').trim()
const invalid = message => [{ valid: false, message }]
const unique = values => [...new Set(values.filter(Boolean))]
const EDITABLE_HEADER_FIELDS = [
  'PODate', 'ExpectedDeliveryDate', 'ShipToWarehouseCode', 'Remarks', 'Requirements',
  'DiscountAmount', 'TaxAmount', 'RecoverableTaxAmount', 'ExtraChargesBreakup'
]
const EDITABLE_ITEM_FIELDS = ['Quantity', 'TaxCode', 'Description', 'Remarks']
const DIRECT_ITEM_FIELDS = [...EDITABLE_ITEM_FIELDS, 'Rate', 'SupplierItemCode']

export const isAcceptedQuotationItem = row => isQuoteActive(row) && row._action !== 'deactivate' && !isItemAvoided(row) && Boolean(row.Code)
const pick = (row, keys) => Object.fromEntries(keys.filter(key => Object.hasOwn(row, key)).map(key => [key, row[key]]))

export function selectOrderQuotations (supplier, codes, { getQuote, itemsOfQuote, canReadQuotes = false } = {}) {
  if (!canReadQuotes) return []
  const quotes = unique(parseCodes(codes)).map(code => getQuote(code))
  if (!quotes.length) return quotes
  const currency = text(quotes[0]?.Currency)
  const supplierCode = text(supplier)
  return currency && supplierCode && quotes.every(quote =>
    isPoEligible(quote) && text(quote.SupplierCode) === supplierCode && text(quote.Currency) === currency &&
    itemsOfQuote(quote.Code).some(isAcceptedQuotationItem)) ? quotes : []
}

export function mergeQuotationItems (quotations, { itemsOfQuote, getSku }) {
  const lines = new Map()
  const seen = new Set()
  for (const quote of quotations) {
    for (const item of itemsOfQuote(quote.Code)) {
      if (!isAcceptedQuotationItem(item) || seen.has(item.Code)) continue
      seen.add(item.Code)
      const SKU = text(item.SKU)
      const Rate = normalizeNumber(item.Rate)
      const TaxCode = text(item.TaxCode) || text(getSku(SKU)?.taxCode)
      const SupplierItemCode = text(item.SupplierItemCode)
      const key = JSON.stringify([SKU, Rate, TaxCode, SupplierItemCode])
      if (!lines.has(key)) {
        lines.set(key, {
          SKU, Rate, TaxCode, SupplierItemCode, UOM: text(item.UOM),
          Description: text(item.Description), Remarks: text(item.Remarks),
          Status: 'Active', Quantity: 0, codes: []
        })
      }
      const line = lines.get(key)
      line.Quantity += normalizeNumber(item.Quantity)
      line.codes.push(item.Code)
    }
  }
  return [...lines.values()].map(({ codes, ...line }) => ({ ...line, SupplierQuotationItemCodes: codes.join(',') }))
}

export const sourceCodesOf = item => unique(parseCodes(item?.SupplierQuotationItemCodes || item?.SupplierQuotationItemCode))
const orderProcurementCodes = order => unique(parseCodes(order?.ProcurementCodes || order?.ProcurementCode))
const orderQuotationCodes = order => unique(parseCodes(order?.SupplierQuotationCodes || order?.SupplierQuotationCode))
const linkedRfqs = (quotes, getRFQ) => unique(quotes.map(row => row.RFQCode)).map(getRFQ).filter(Boolean)

export function purchaseOrderDefaults (record, codes, source, actorName = '') {
  const quotations = selectOrderQuotations(record.SupplierCode, codes, source)
  const today = new Date()
  let expectedDeliveryDate = ''
  for (const quote of quotations) {
    const leadTime = readRequirementFulfillment(quote.RequirementFulfillment).RequirementLeadTime?.value
    if (Number.isFinite(leadTime) && leadTime >= 0) {
      expectedDeliveryDate = toDateOnly(addDays(today, Math.round(leadTime)))
      break
    }
  }
  const rfqs = linkedRfqs(quotations, source.getRFQ)
  const ProcurementCodes = unique(quotations.map(quote => text(quote.ProcurementCode) || text(source.getRFQ(quote.RFQCode)?.ProcurementCode)))
  const links = {
    SupplierQuotationCodes: quotations.map(quote => quote.Code).join(','),
    ProcurementCodes: ProcurementCodes.join(','),
    Currency: quotations[0]?.Currency || source.supplierCurrency?.(record.SupplierCode) || ''
  }
  const items = mergeQuotationItems(quotations, source)
  const header = resourceRow(RESOURCE_NAME, {
    PODate: toDateOnly(today), Username: actorName, ExpectedDeliveryDate: expectedDeliveryDate,
    ShipToWarehouseCode: rfqs.find(rfq => text(rfq.WarehouseCode))?.WarehouseCode || '',
    Requirements: serializePurchaseOrderRequirements(source.prefillTerms?.(quotations, rfqs)),
    ...sumQuotationFinancials(quotations), ...links
  })
  return { header, links, items, rfqs, quotations }
}

function shipmentCoverage (lines, getQuoteItem) {
  const quantities = new Map()
  for (const line of lines) {
    if (!isActiveOrderItem(line)) continue
    let balance = normalizeNumber(line.Quantity)
    const linked = sourceCodesOf(line).map(getQuoteItem)
    const known = linked.filter(row => row?.RFQItemCode)
    const sameRequest = known.length === linked.length && known.every(row => row.RFQItemCode === known[0]?.RFQItemCode)
    for (const { RFQItemCode, Quantity } of known) {
      if (balance <= 0) break
      const quantity = sameRequest ? balance : Math.min(balance, normalizeNumber(Quantity))
      if (quantity <= 0) continue
      quantities.set(RFQItemCode, (quantities.get(RFQItemCode) || 0) + quantity)
      balance -= quantity
    }
  }
  return quantities
}

export function orderedQuantitiesByRFQItem (orders, itemsOfOrder, getQuoteItem) {
  return shipmentCoverage(orders.filter(row => isActiveRow(row) && progressOf(row) !== CANCELLED).flatMap(row => itemsOfOrder(row.Code)),
    getQuoteItem)
}

export function coveredRFQs ({ rfqs, items, source }) {
  const newQuantities = shipmentCoverage(items, source.getQuoteItem)
  const previous = source.orderedQuantities?.() || new Map()
  return rfqs.filter(rfq => {
    if (!isActiveRow(rfq) || !canCloseRFQ(rfq)) return false
    const lines = source.itemsOfRFQ(rfq.Code)
    return lines.length > 0 && lines.some(row => (newQuantities.get(row.Code) || 0) > 0) && lines.every(row =>
      (previous.get(row.Code) || 0) + (newQuantities.get(row.Code) || 0) >= normalizeNumber(row.Quantity))
  })
}

const FINANCIAL_LABELS = {
  DiscountAmount: 'Discount', TaxAmount: 'Tax', RecoverableTaxAmount: 'Recoverable tax'
}

const requiredLabels = {
  SupplierCode: 'Choose a supplier.', ProcurementCodes: 'The order needs a linked procurement.', PODate: 'Enter an order date.',
  ShipToWarehouseCode: 'Choose the ship-to warehouse.', Currency: 'Choose a currency.'
}

export function purchaseOrderDraftErrors ({ record = {}, items = [], quotationCodes, source, order } = {}) {
  const live = items.filter(isActiveOrderItem)
  const errors = {}
  const codes = order ? orderQuotationCodes(order) : parseCodes(quotationCodes ?? record.SupplierQuotationCodes)
  const direct = !codes.length
  if (order && !isEditable(order)) errors.Progress = 'Only an active created order can be edited.'
  if (!order && source?.isActiveSupplier && !source.isActiveSupplier(record.SupplierCode)) {
    errors.SupplierCode = 'Choose an active supplier.'
  }
  if (!order && !direct && !selectOrderQuotations(record.SupplierCode, codes, source).length) {
    errors.SupplierQuotationCodes = 'Tick active selected quotes with accepted items, one supplier and one currency.'
  }
  if (!order && !direct && orderProcurementCodes(record).some(code => !source?.getProcurement(code))) {
    errors.ProcurementCodes = 'The linked procurements must be available to place this order.'
  }
  const fields = source?.requiredHeaders?.(RESOURCE_NAME)
  for (const key of new Set([...(fields || []), ...Object.keys(requiredLabels)])) {
    if (direct && ['SupplierQuotationCodes', 'SupplierQuotationCode'].includes(key)) continue
    if (!text(record[key]) && !errors[key]) errors[key] = requiredLabels[key] || key + ' is required.'
  }
  if (text(record.PODate) && !toDateOnly(record.PODate)) errors.PODate = 'Enter a valid date.'
  const deliveryDate = text(record.ExpectedDeliveryDate)
  if (deliveryDate && (deliveryDate.length !== 10 || !isMatch(deliveryDate, 'yyyy-MM-dd'))) {
    errors.ExpectedDeliveryDate = 'Enter a valid date.'
  }
  if (!live.length) errors.Items = 'Keep at least one order item.'
  const seen = new Set()
  live.forEach((row, index) => {
    const key = 'Items.' + index
    if (!text(row.SKU)) errors[key] = 'An order item needs a SKU.'
    else if (!direct && !sourceCodesOf(row).length) errors[key] = 'An order item needs a source quote item.'
    else if (direct && seen.has(row.SKU)) errors[key] = 'Order each SKU only once.'
    seen.add(row.SKU)
    if (normalizeNumber(row.Quantity) <= 0) errors[key + '.Quantity'] = 'Enter a quantity above zero.'
    if (direct && (!text(row.Rate) || !Number.isFinite(Number(row.Rate)) || Number(row.Rate) < 0)) {
      errors[key + '.Rate'] = 'Enter a rate of zero or more.'
    }
  })
  for (const [key, label] of Object.entries(FINANCIAL_LABELS)) {
    if (normalizeNumber(record[key]) < 0) errors[key] = label + ' must be zero or more.'
  }
  for (const [key, amount] of Object.entries(parseExtraChargesBreakup(record.ExtraChargesBreakup))) {
    if (amount < 0) errors['ExtraChargesBreakup.' + key] = chargeLabel(key) + ' must be zero or more.'
  }
  for (const [column, term] of Object.entries(parsePurchaseOrderRequirements(record.Requirements))) {
    if (term.type === 'fixed' && !term.options.length) errors['Requirements.' + column] = 'Choose at least one option.'
    if (term.type === 'scaled' && term.value === null) errors['Requirements.' + column] = 'Enter a number for this term.'
  }
  return errors
}

export function validatePurchaseOrderDraft (input = {}, step = 4) {
  const errors = purchaseOrderDraftErrors(input)
  return Object.entries(errors).find(([key]) => {
    if (key.startsWith('Items') || Object.hasOwn(FINANCIAL_LABELS, key) || key.startsWith('ExtraChargesBreakup.')) return step >= 2
    if (key.startsWith('Requirements.')) return step >= 3
    return true
  })?.[1] || ''
}

function childRows (items, saved, orderCode, direct = false, getSku) {
  const requested = new Map(items.filter(row => row.Code).map(row => [row.Code, row]))
  const rows = []
  for (const original of saved?.values() || []) {
    if (!isActiveOrderItem(original)) continue
    const next = requested.get(original.Code)
    rows.push(isActiveOrderItem(next)
      ? resourceRow(ITEMS_RESOURCE, original, pick(next, direct ? DIRECT_ITEM_FIELDS : EDITABLE_ITEM_FIELDS), {
        SupplierQuotationItemCodes: direct ? '' : sourceCodesOf(original).join(','), _action: 'update'
      })
      : { Code: original.Code, Status: 'Inactive', _action: 'deactivate' })
  }
  for (const row of items) {
    if (!row || (orderCode && (!direct || row.Code))) continue
    if (!direct) {
      if (isActiveOrderItem(row)) rows.push(resourceRow(ITEMS_RESOURCE, row, { _action: 'create' }))
      continue
    }
    if (!isActiveOrderItem({ ...row, Status: row.Status ?? 'Active' })) continue
    const sku = getSku?.(row.SKU)
    rows.push(resourceRow(ITEMS_RESOURCE, {
      SKU: row.SKU, UOM: sku?.uom || row.UOM || '', Rate: 0, TaxCode: sku?.taxCode || '', Status: 'Active'
    }, pick(row, DIRECT_ITEM_FIELDS), { SupplierQuotationItemCodes: '', _action: 'create' }))
  }
  return rows
}

function primaryNode (record, rows, order, approve = false) {
  const permissions = order ? { update: 'You are not allowed to edit this purchase order.' }
    : { create: 'You are not allowed to create a purchase order.' }
  if (approve) permissions.approve = 'You are not allowed to approve this purchase order.'
  return {
    resource: RESOURCE_NAME, ...(order ? { code: order.Code } : {}), record,
    children: [{ resource: ITEMS_RESOURCE, records: rows }], permissions
  }
}

const requiredValues = (source, resource, row) => pick(row, source.requiredHeaders?.(resource) || [])
function transitionRecord (node, source, row) {
  return node && { ...node, role: row.Code, record: { ...requiredValues(source, node.resource, row), ...node.record } }
}

function quotationTransition (source, quote, Progress) {
  return transitionRecord({
    resource: QUOTATIONS, code: quote.Code, record: { Progress },
    permissions: { update: 'You are not allowed to update the linked supplier quotations.' }
  }, source, quote)
}

export function buildPurchaseOrderCreateChainNodes (input = {}) {
  const {
    record = {}, quotationCodes = record.SupplierQuotationCodes, source, actorName = '', actorRole = '', internalNote = '',
    approveOnCreate = false, canApproveOnCreate = false, closeRFQCodes = [], draft = false
  } = input
  if (!source) return invalid('The purchase order source records must be available.')
  const direct = !parseCodes(quotationCodes).length
  const { header, links, items, quotations, rfqs } = purchaseOrderDefaults(record, quotationCodes, source, actorName)
  const sourced = new Map(items.map(row => [row.SupplierQuotationItemCodes, row]))
  const selected = direct ? input.items || [] : (input.items ?? items).filter(isActiveOrderItem).flatMap(row => {
    const original = sourced.get(row.SupplierQuotationItemCodes)
    return original ? [{ ...original, ...pick(row, EDITABLE_ITEM_FIELDS) }] : []
  })
  const rows = childRows(selected, null, null, direct, source.getSku)
  const approve = approveOnCreate && canApproveOnCreate
  const previousStamp = record.Progress === APPROVED && record.ProgressApprovedAt
  const stamps = approve && !previousStamp ? stampFields(PROGRESS_META[APPROVED].stamp, actorName) : {}
  const approval = approve ? {
    Progress: APPROVED,
    ProgressApprovedAt: previousStamp || stamps.ProgressApprovedAt,
    ProgressApprovedBy: previousStamp ? record.ProgressApprovedBy : stamps.ProgressApprovedBy,
    InternalNotes: appendInternalNote('', internalNote, actorName, previousStamp || stamps.ProgressApprovedAt)
  } : { Progress: CREATED, ProgressApprovedAt: '', ProgressApprovedBy: '', InternalNotes: '' }
  const orderLinks = direct ? {
    ...links, ProcurementCodes: batchRef(PROCUREMENT_REF_PATH), Currency: record.Currency ?? links.Currency
  } : links
  const form = resourceRow(RESOURCE_NAME, header, record, orderLinks, approval, {
    Requirements: serializePurchaseOrderRequirements(record.Requirements ?? header.Requirements),
    ...computeTotals({ ...header, ...record }, rows)
  })
  const problem = validatePurchaseOrderDraft({ record: form, items: rows, quotationCodes, source })
  if (!draft && problem) return invalid(problem)
  const primary = primaryNode(form, rows, null, approve)
  if (direct && !problem) return [buildProcurementCreateNode({ progress: PO_ISSUED, actorName, actorRole }), primary]
  if (!quotations.length) return [primary]

  const procurementNodes = orderProcurementCodes(form).map(code => source.getProcurement(code)).filter(Boolean)
    .map(row => transitionRecord(buildProcurementProgressNode(row, PO_ISSUED), source, row))
  const offered = closeRFQCodes.length ? coveredRFQs({ rfqs, items: rows, source }) : []
  const selectedRFQs = new Set(closeRFQCodes)
  const closeNodes = offered.filter(rfq => selectedRFQs.has(rfq.Code)).map(rfq => {
    const node = buildRFQCloseNode(rfq, actorName, 'Covered by purchase orders.')
    return node && { ...node, role: rfq.Code }
  })
  return [primary, ...quotations.map(row => quotationTransition(source, row, PO_GENERATED)),
    ...procurementNodes, ...closeNodes].filter(Boolean)
}

export function buildPurchaseOrderEditChainNodes ({ order, record = order, items, savedItems, source, draft = false } = {}) {
  if (!order?.Code || !isEditable(order)) return invalid('Only an active created order can be edited.')
  const direct = !orderQuotationCodes(order).length
  const rows = childRows(items ?? [...savedItems.values()], savedItems, order.Code, direct, source?.getSku)
  const header = { ...order, ...pick(record, EDITABLE_HEADER_FIELDS), ...(direct ? pick(record, ['Currency']) : {}) }
  const form = resourceRow(RESOURCE_NAME, header, {
    Requirements: serializePurchaseOrderRequirements(header.Requirements), ...computeTotals(header, rows)
  })
  const problem = validatePurchaseOrderDraft({ record: form, items: rows, source, order })
  return !draft && problem ? invalid(problem) : [primaryNode(form, rows, order)]
}

const actionRules = {
  Approve: { can: canApprove, to: APPROVED, note: true },
  Send: { can: canSend, to: SENT },
  Acknowledge: { can: canAcknowledge, to: ACKNOWLEDGED },
  SupplierConfirm: { can: canSupplierConfirm, to: SUPPLIER_CONFIRMED, comment: true },
  Close: { can: canClose, to: CLOSED, comment: true },
  Cancel: { can: canCancel, to: CANCELLED, note: true, comment: true }
}

export function cancelBlocker (order, receivings = []) {
  if (!order?.Code || !canCancel(order)) return 'This purchase order cannot be cancelled at its current step.'
  if (receivings.some(row => row.PurchaseOrderCode === order.Code && receivingBlocksCancel(row))) {
    return 'Cancel the active receiving records before cancelling this order.'
  }
  return ''
}

export function buildPurchaseOrderActionNodes ({ order, action, comment = '', internalNote = '', actorName = '', source } = {}) {
  const rule = actionRules[action]
  if (!order?.Code || !rule?.can(order)) return invalid('This action is not open for the purchase order.')
  const reason = text(comment)
  const fields = rule.comment ? { [PROGRESS_META[rule.to].stamp + 'Comment']: reason } : {}
  if (rule.note && text(internalNote)) fields.InternalNotes = appendInternalNote(order.InternalNotes, internalNote, actorName)
  const primary = {
    resource: RESOURCE_NAME,
    actions: [{ action, code: order.Code, column: 'Progress', columnValue: rule.to, data: { fields } }],
    permissions: { [action]: 'You are not allowed to use this purchase order action.' }
  }
  if (action !== 'Cancel') return [primary]
  if (!source || source.canReadReceivings === false) return invalid('You need access to the receiving records to cancel this order.')
  const receivings = source.receivingsOf(order.Code)
  const blocker = cancelBlocker(order, receivings)
  if (blocker || !reason) return invalid(blocker || 'Enter a cancellation reason.')
  const quotationCodes = orderQuotationCodes(order)
  if (quotationCodes.length && source.canReadQuotes === false) {
    return invalid('You need read access to the linked supplier quotations to cancel this order.')
  }
  const usedElsewhere = new Set(source.activeOrders().filter(row => row.Code !== order.Code && progressOf(row) !== CANCELLED)
    .flatMap(orderProcurementCodes))
  if (!quotationCodes.length) {
    const procurements = orderProcurementCodes(order).filter(code => !usedElsewhere.has(code) && !source.hasUpstreamProcurementUse?.(code))
      .map(source.getProcurement)
    if (procurements.some(row => !row)) return invalid('The linked procurements must be available to cancel this order.')
    return [primary, ...procurements.map(row => transitionRecord(
      buildProcurementCancelNode(row, { actorName, comment: reason }), source, row
    ))].filter(Boolean)
  }
  const quotations = quotationCodes.map(source.getQuote)
  if (quotations.some(quote => !quote)) return invalid('The linked supplier quotations must be available to cancel this order.')
  const quoteNodes = quotations.filter(row => isQuoteActive(row) && quoteProgress(row) === PO_GENERATED)
    .map(row => quotationTransition(source, row, SELECTED))
  const rfqCodes = unique([...quotations.map(quote => quote.RFQCode), order.RFQCode])
  const rfqs = rfqCodes.map(source.getRFQ)
  if (rfqs.some(rfq => !rfq)) return invalid('The linked RFQs must be available to cancel this order.')
  const rfqNodes = rfqs.filter(isActiveRow).map(row => {
    const node = buildRFQReopenNode(row)
    return transitionRecord(node && { ...node, permissions: { update: 'You are not allowed to reopen this RFQ.' } }, source, row)
  })
  const procurements = orderProcurementCodes(order).filter(code => !usedElsewhere.has(code)).map(source.getProcurement)
  if (procurements.some(row => !row)) return invalid('The linked procurements must be available to cancel this order.')
  const procurementNodes = procurements.filter(row => procurementProgress(row) === PO_ISSUED)
    .map(row => transitionRecord(buildProcurementRollbackNode(row, QUOTATIONS_RECEIVED), source, row))
  return [primary, ...quoteNodes, ...rfqNodes, ...procurementNodes].filter(Boolean)
}

export const buildPurchaseOrderCancelChainNodes = input => buildPurchaseOrderActionNodes({ ...input, action: 'Cancel' })
