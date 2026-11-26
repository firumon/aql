import { differenceInCalendarDays, parseISO } from 'date-fns'
import { resourceRow, useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { addDays, parseAnyDate, toDateOnly } from 'src/utils/dateHelpers'
import { textOrRef } from 'src/utils/appHelpers'
import {
  DRAFT, ASSIGNED, SENT, SUPPLIER_ASSIGNED, SUPPLIER_SENT, SUPPLIER_RESPONDED
} from 'src/_resource/Operation/RFQs/composables/useRFQProgress'
import { RESOURCE_NAME as RFQS } from 'src/_resource/Operation/RFQs/composables/useRFQResource'
import { buildSupplierRespondedNodes } from 'src/_resource/Operation/RFQs/composables/useRFQPayload'
import { buildProcurementProgressNode } from 'src/_resource/Operation/Procurements/composables/useProcurementPayload'
import { QUOTATIONS_RECEIVED } from 'src/_resource/Operation/Procurements/composables/useProcurementProgress'
import { RESOURCE_NAME, ITEMS_RESOURCE, useSupplierQuotationResource } from './useSupplierQuotationResource'
import {
  VERIFIED, SELECTED, QUOTATION_ACTIONS, ITEM_FULFILLMENT_OPTIONS,
  PROGRESS_STAMP_PREFIX, isActiveRow, isEditable, isItemAvoided, progressOf, canQuotationAction
} from './useSupplierQuotationProgress'
import { isQuotedItem, quotationFulfillment, quotationTotals } from './useSupplierQuotationTotals'

export { RESOURCE_NAME, ITEMS_RESOURCE }

const text = value => String(value ?? '').trim()
const invalid = message => [{ valid: false, message }]
const entryNumber = value => typeof value === 'number' || typeof value === 'string' && value.trim() ? Number(value) : NaN
const nonNegative = value => Number.isFinite(entryNumber(value)) && entryNumber(value) >= 0
const CREATE = { create: 'You are not allowed to create this quotation.' }
const UPDATE = { update: 'You are not allowed to update this quotation.' }
const allowedSupplierStates = [SUPPLIER_ASSIGNED, SUPPLIER_SENT, SUPPLIER_RESPONDED]

export const toDateInputValue = (date = new Date()) => toDateOnly(date)

const validityDate = (value, fallback = null) => {
  const raw = text(value)
  if (!raw) return fallback
  if (typeof value !== 'string') return parseAnyDate(value)
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? parseAnyDate(parseISO(raw)) : null
}

export function validUntilDateFromDays (baseDate, days) {
  const offset = entryNumber(days)
  if (!Number.isSafeInteger(offset)) return ''
  return toDateOnly(addDays(validityDate(baseDate, new Date()), offset))
}

export function validityDaysFromDate (baseDate, validUntilDate) {
  const start = validityDate(baseDate, new Date())
  const end = validityDate(validUntilDate)
  return start && end ? differenceInCalendarDays(end, start) : ''
}

export const canCaptureOnRfq = rfq => isActiveRow(rfq) && [ASSIGNED, SENT].includes(progressOf(rfq))
export const canCaptureFromSupplier = (row, rfqCode) =>
  isActiveRow(row) && Boolean(row.Code && row.SupplierCode) && row.RFQCode === rfqCode && allowedSupplierStates.includes(progressOf(row))

export function readRequirementFulfillment (value) {
  let parsed = value
  if (typeof value === 'string') {
    try { parsed = JSON.parse(value) } catch { return {} }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
  return Object.fromEntries(Object.entries(parsed).flatMap(([column, answer]) => {
    if (!column.startsWith('Requirement') || !['scaled', 'fixed'].includes(answer?.type)) return []
    const { type } = answer
    const amount = entryNumber(answer.value)
    const normalized = type === 'scaled'
      ? { type, value: Number.isFinite(amount) ? amount : null }
      : { type, option: text(answer.option) || null }
    const note = String(answer.note ?? '')
    return [[column, note ? { ...normalized, note } : normalized]]
  }))
}

export function writeRequirementFulfillment (value, requirements = []) {
  const answers = readRequirementFulfillment(value)
  for (const { column, type } of requirements) {
    if (answers[column]?.type !== type) answers[column] = type === 'scaled' ? { type, value: null } : { type, option: null }
  }
  return JSON.stringify(answers)
}

export function buildQuotationHeaderRecord (form = {}, { items = [], sourceItems = [], requirements = [], links = {} } = {}) {
  const header = resourceRow(RESOURCE_NAME, form, links)
  const partial = header.PartialQuoting
  return resourceRow(RESOURCE_NAME, header, {
    PartialQuoting: partial == null || partial === '' ? 'No' : partial,
    RequirementFulfillment: writeRequirementFulfillment(header.RequirementFulfillment, requirements),
    ...quotationFulfillment(sourceItems, items),
    ...quotationTotals(header, items)
  })
}

export function buildQuotationItemRecord (item = {}, {
  sourceItem = {}, saved = null, parentCode = '', defaultTaxCode = sourceItem.skuRecord?.taxCode ?? ''
} = {}) {
  const row = resourceRow(ITEMS_RESOURCE, saved, item)
  const quantity = nonNegative(row.Quantity) ? Number(row.Quantity) : row.Quantity
  const sameMinimum = saved?.MOQ === saved?.Quantity || entryNumber(saved?.MOQ) === entryNumber(saved?.Quantity)
  const previousMOQ = sameMinimum ? undefined : saved?.MOQ
  const requestedMOQ = Object.hasOwn(item, 'MOQ') ? item.MOQ : previousMOQ
  const moq = requestedMOQ == null || requestedMOQ === '' ? quantity : requestedMOQ
  return resourceRow(ITEMS_RESOURCE, {
    ...(saved?.Code ? { Code: saved.Code } : {}),
    ...(parentCode ? { SupplierQuotationCode: parentCode } : {}),
    RFQItemCode: sourceItem.Code, SKU: sourceItem.SKU, UOM: sourceItem.UOM,
    SupplierItemCode: row.SupplierItemCode ?? '',
    TaxCode: Object.hasOwn(item, 'TaxCode') ? (item.TaxCode ?? '') : (saved ? (saved.TaxCode ?? '') : defaultTaxCode),
    Description: row.Description ?? sourceItem.Description ?? '',
    Quantity: quantity,
    MOQ: nonNegative(moq) ? Number(moq) : moq,
    Avoided: row.Avoided ?? '',
    Rate: nonNegative(row.Rate) ? Number(row.Rate) : row.Rate,
    QualityFulfillment: row.QualityFulfillment ?? '', DeliveryFulfillment: row.DeliveryFulfillment ?? '',
    Remarks: row.Remarks ?? '',
    _action: saved?.Code ? 'update' : 'create'
  })
}

export function validateQuotationDraft ({
  form = {}, record = form, items = [], quotation = null, rfq = null, supplierRow = null, sourceItems = [], moqItem = null
} = {}) {
  if (moqItem) {
    if (!nonNegative(moqItem.MOQ)) return 'MOQ must be a number of zero or more.'
    const quantity = entryNumber(moqItem.Quantity)
    return quantity > 0 && entryNumber(moqItem.MOQ) > quantity ? 'MOQ cannot be more than the quantity.' : ''
  }
  if (quotation) {
    if (!isEditable(quotation)) return 'Only an active received quotation can be changed.'
    if (['ProcurementCode', 'RFQCode', 'RFQSupplierCode', 'SupplierCode'].some(key => record[key] !== quotation[key])) {
      return 'The RFQ and supplier cannot be changed on a saved quotation.'
    }
  } else {
    if (!canCaptureOnRfq(rfq) || rfq.Code !== record.RFQCode) return 'Choose an active assigned or sent RFQ.'
    if (!canCaptureFromSupplier(supplierRow, rfq.Code) || supplierRow.Code !== record.RFQSupplierCode ||
      supplierRow.SupplierCode !== record.SupplierCode) return 'Choose an active supplier on this RFQ.'
    if (record.ProcurementCode !== rfq.ProcurementCode) return 'Use the procurement linked to the RFQ.'
  }

  const { requiredHeaders } = useResourceConfig(RESOURCE_NAME)
  for (const header of requiredHeaders.value || []) {
    if (!text(record[header])) return `${header} is required.`
  }
  if (!parseAnyDate(record.Date)) return 'Enter a valid quotation date.'
  if (text(record.ValidUntilDate) && !parseAnyDate(record.ValidUntilDate)) return 'Enter a valid expiry date.'
  if (!['', 'Yes', 'No'].includes(record.PartialQuoting ?? '')) return 'Choose Yes or No for Partial Quoting.'

  const required = new Set(sourceItems.filter(row => isActiveRow(row) && row._action !== 'deactivate').map(row => row.Code))
  const seen = new Set()
  for (const item of items) {
    if (item?._action === 'deactivate') continue
    if (!isQuotedItem(item) || !required.has(item.RFQItemCode) || !text(item.SKU) || !text(item.UOM)) {
      return 'Each quoted line needs an active RFQ item, SKU, and UOM.'
    }
    if (seen.has(item.RFQItemCode)) return 'Quote each RFQ item only once.'
    seen.add(item.RFQItemCode)
    if (!nonNegative(item.Quantity) || !nonNegative(item.Rate)) return 'Quantity and rate must be numbers of zero or more.'
    const moqError = validateQuotationDraft({ moqItem: item })
    if (moqError) return moqError
    if (!['', 'Yes'].includes(item.Avoided ?? '')) return 'Avoided must be blank or Yes.'
    for (const [key, options] of Object.entries(ITEM_FULFILLMENT_OPTIONS)) {
      if (text(item[key]) && !options.includes(item[key])) return `Choose a valid ${key} value.`
    }
  }
  return seen.size ? '' : 'Add at least one quoted item.'
}

export function buildQuotationCaptureSideNodes ({ rfq, supplierRow, procurement, actorName = '' } = {}) {
  if (!canCaptureOnRfq(rfq) && !(isActiveRow(rfq) && progressOf(rfq) === DRAFT)) return []
  if (!canCaptureFromSupplier(supplierRow, rfq.Code)) return []
  const nodes = buildSupplierRespondedNodes({ supplierRow, actorName })
  if (rfq?.Code && [DRAFT, ASSIGNED].includes(progressOf(rfq))) {
    nodes.push({
      resource: RFQS, code: rfq.Code, record: { Progress: SENT },
      permissions: { update: 'You are not allowed to update this RFQ.' }
    })
  }
  const procurementNode = procurement?.Code === rfq.ProcurementCode
    ? buildProcurementProgressNode(procurement, QUOTATIONS_RECEIVED) : null
  if (procurementNode) nodes.push(procurementNode)
  return nodes
}

const draftItems = (items, sourceItems, savedItems, parentCode) => {
  const source = new Map(sourceItems.filter(isActiveRow).map(row => [row.Code, row]))
  const seen = new Set()
  const drafts = []

  for (const item of items) {
    if (item?._action === 'deactivate') continue
    const code = item?.RFQItemCode
    if (!source.has(code)) {
      drafts.push(item)
      continue
    }
    seen.add(code)
    drafts.push(buildQuotationItemRecord(item, {
      sourceItem: source.get(code), saved: savedItems.get(code), parentCode
    }))
  }
  for (const saved of savedItems.values()) {
    if (isQuotedItem(saved) && !seen.has(saved.RFQItemCode)) drafts.push({ Code: saved.Code, _action: 'deactivate' })
  }
  return drafts
}

function quotationDraftNodes ({
  record = {}, items = [], quotation = null, sourceItems = [], requirements = [],
  rfq = null, supplierRow = null, procurement = null, actorName = '', savedItems = null
} = {}, requireValid = false) {
  if (quotation && !isEditable(quotation)) return invalid('Only an active received quotation can be changed.')

  const code = quotation?.Code
  const saved = savedItems || (code ? useSupplierQuotationResource().savedItemsByRfqItem(code) : new Map())
  const lines = draftItems(items, sourceItems, saved, code)
  const defaults = quotation || resourceRow(RESOURCE_NAME)
  const links = {
    RFQCode: quotation?.RFQCode ?? record.RFQCode ?? '',
    ProcurementCode: quotation?.ProcurementCode ?? rfq?.ProcurementCode ?? '',
    RFQSupplierCode: quotation?.RFQSupplierCode ?? record.RFQSupplierCode ?? '',
    SupplierCode: quotation?.SupplierCode ?? supplierRow?.SupplierCode ?? '',
    Username: quotation?.Username || record.Username || actorName,
    Progress: defaults.Progress, Status: defaults.Status
  }
  if (code) links.Code = code

  const header = buildQuotationHeaderRecord(record, { items: lines, sourceItems, requirements, links })
  const primary = {
    resource: RESOURCE_NAME, ...(code ? { code } : {}),
    record: header, children: lines.length ? [{ resource: ITEMS_RESOURCE, records: lines }] : [],
    permissions: code ? UPDATE : CREATE
  }

  const problem = validateQuotationDraft({ record: header, items: lines, quotation, rfq, supplierRow, sourceItems })
  if (requireValid && problem) return invalid(problem)
  if (code || problem) return [primary]
  return [primary, ...buildQuotationCaptureSideNodes({ rfq, supplierRow, procurement, actorName })]
}

export const syncQuotationDraftNodes = input => quotationDraftNodes(input)

export function buildQuotationCaptureChainNodes ({ form = {}, record = form, ...input } = {}) {
  return quotationDraftNodes({ ...input, record, quotation: null }, true)
}

export function buildQuotationUpdateChainNodes ({ quotation, form = {}, record = form, ...input } = {}) {
  if (!quotation?.Code) return invalid('Choose a saved quotation to change.')
  return quotationDraftNodes({ ...input, record, quotation }, true)
}

export function buildQuotationActionNode (quotation, action, comment = '') {
  const code = textOrRef(quotation?.Code)
  if (!code || !canQuotationAction(quotation, action)) return invalid('This action is not open for the quotation.')
  const { to, comment: commentRule } = QUOTATION_ACTIONS[action]
  const reason = text(comment)
  if (commentRule === 'required' && !reason) return invalid('Enter a reason before using this action.')

  const fields = commentRule ? { Comment: reason } : {}
  if (action === 'Deselect') {
    const prefix = PROGRESS_STAMP_PREFIX[VERIFIED]
    for (const suffix of ['At', 'By', 'Comment']) {
      const key = prefix + suffix
      if (key in quotation) fields[key] = quotation[key] ?? ''
    }
  }
  return {
    resource: RESOURCE_NAME,
    actions: [{ action, code, column: 'Progress', columnValue: to, data: { fields } }],
    permissions: { [action.toLowerCase()]: `You are not allowed to ${action.toLowerCase()} this quotation.` }
  }
}

export const buildQuotationVerifyNode = (quotation, comment) => buildQuotationActionNode(quotation, 'Verify', comment)
/** @deprecated Use buildQuotationVerifyNode. */ export const buildQuotationAcceptNode = buildQuotationVerifyNode
export const buildQuotationRejectNode = (quotation, comment) => buildQuotationActionNode(quotation, 'Reject', comment)
export const buildQuotationCancelNode = (quotation, comment) => buildQuotationActionNode(quotation, 'Cancel', comment)
export const buildQuotationSelectNode = quotation => buildQuotationActionNode(quotation, 'Select')
export const buildQuotationDeselectNode = quotation => buildQuotationActionNode(quotation, 'Deselect')
export const buildQuotationCloseNode = (quotation, comment) => buildQuotationActionNode(quotation, 'Close', comment)

export function buildQuotationRejectChainNodes ({ quotation, comment } = {}) {
  const node = buildQuotationRejectNode(quotation, comment)
  return Array.isArray(node) ? node : [node]
}

export function buildQuotationEvaluationNodes (quotations = [], selectedCodes, { avoidedByQuote = {}, rejectQuotes = {} } = {}) {
  if (selectedCodes === undefined) return []
  const selected = new Set(selectedCodes)
  const { quotationItemsOf } = useSupplierQuotationResource()
  const { requiredHeaders, resourceHeaders, allowed } = useResourceConfig(ITEMS_RESOURCE)
  const nodes = []
  for (const quotation of quotations) {
    if (!isActiveRow(quotation)) continue
    const progress = progressOf(quotation)
    if (progress !== VERIFIED && progress !== SELECTED) continue
    const code = quotation.Code
    const checked = selected.has(code)
    const reject = Object.hasOwn(rejectQuotes, code)
    if (reject && (checked || progress !== VERIFIED)) return invalid('Only unselected verified quotations can be rejected.')
    if (!checked) {
      if (progress === SELECTED) nodes.push(buildQuotationDeselectNode(quotation))
      if (reject) {
        const comment = text(rejectQuotes[code])
        if (!comment) return invalid(`Enter a rejection comment for ${code}.`)
        nodes.push(buildQuotationRejectNode(quotation, comment))
      }
      continue
    }

    const items = quotationItemsOf(code)
    const partial = quotation.PartialQuoting === 'Yes'
    const skipped = partial ? avoidedByQuote[code] ?? items.filter(isItemAvoided).map(item => item.Code) : []
    if (!Array.isArray(skipped)) return invalid(`Choose valid quote items for ${code}.`)
    const avoided = new Set(skipped)
    const itemCodes = new Set(items.map(item => item.Code))
    if (skipped.some(itemCode => !itemCodes.has(itemCode))) return invalid(`Choose valid quote items for ${code}.`)
    if (partial && !items.some(item => !avoided.has(item.Code))) return invalid(`Include at least one item in ${code}.`)
    if (progress === VERIFIED) nodes.push(buildQuotationSelectNode(quotation))
    for (const item of items) {
      const value = avoided.has(item.Code) ? 'Yes' : ''
      if ((item.Avoided ?? '') === value) continue
      if (!item.Code) return invalid(`A quoted item in ${code} has no code.`)
      if (!resourceHeaders.value.includes('Avoided')) return invalid('The quoted item fields are still loading or need to be synced.')
      if (!allowed('update', ITEMS_RESOURCE, item)) return invalid('You are not allowed to change quoted items.')
      const record = Object.fromEntries(requiredHeaders.value.map(header => [header, item[header]]))
      if (Object.values(record).some(field => field == null || field === '')) return invalid(`A quoted item in ${code} is missing required data.`)
      nodes.push({
        resource: ITEMS_RESOURCE, role: item.Code, code: item.Code, record: { ...record, Avoided: value },
        permissions: { update: 'You are not allowed to change quoted items.' }
      })
    }
  }
  return nodes.flat()
}

export function useSupplierQuotationPayload () {
  return {
    buildQuotationHeaderRecord, buildQuotationItemRecord, validateQuotationDraft, syncQuotationDraftNodes,
    buildQuotationCaptureSideNodes, buildQuotationCaptureChainNodes, buildQuotationUpdateChainNodes,
    buildQuotationActionNode, buildQuotationVerifyNode, buildQuotationRejectNode, buildQuotationCancelNode,
    buildQuotationSelectNode, buildQuotationDeselectNode, buildQuotationCloseNode, buildQuotationEvaluationNodes,
    readRequirementFulfillment, writeRequirementFulfillment, validUntilDateFromDays, validityDaysFromDate
  }
}
