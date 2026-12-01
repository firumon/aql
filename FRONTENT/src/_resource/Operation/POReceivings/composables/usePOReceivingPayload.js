import { resourceRow } from 'src/composables/resources/useResourceConfig'
import { batchRefList } from 'src/utils/appHelpers'
import { toDateOnly } from 'src/utils/dateHelpers'
import { stampFields } from 'src/utils/workflowStamp'
import {
  APPROVED, SENT, ACKNOWLEDGED, SUPPLIER_CONFIRMED, RECEIVED,
  isActiveRow as isActiveOrder, canReceive, parseCodes, progressOf as orderProgress
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderProgress'
import { RESOURCE_NAME as ORDERS } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderResource'
import {
  buildProcurementProgressNode, buildProcurementRollbackNode
} from 'src/_resource/Operation/Procurements/composables/useProcurementPayload'
import {
  GOODS_RECEIVING, PO_ISSUED, progressOf as procurementProgress
} from 'src/_resource/Operation/Procurements/composables/useProcurementProgress'
import { RESOURCE_NAME, ITEMS_RESOURCE } from './usePOReceivingResource'
import {
  DRAFT, CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED, PENDING, ITEM_PROGRESS_META, SETTLEMENT_ACTIONS,
  canConfirm, canCancel, canSettle, canSettleItem, isActiveRow, isEditable, progressOf, settlementKey
} from './usePOReceivingProgress'
import {
  acceptedQty, completesOnConfirm, computeReceivingProgress, confirmedReceivingProgress,
  isEnteredItem, receivingDraftErrors, seedInspectionEntries
} from './usePOReceivingInspection'

export const FORM_ENTRIES = 'receivingEntries'
export const CONFIRM_ON_CREATE = 'confirmOnCreate'
export const CONFIRMATION_COMMENT = 'confirmationComment'
export const FORM_GATE = 'receivingFormGate'
export const FORM_SOURCE_CHANGED = 'receivingSourceChanged'
const FORM_SIDES = 'receivingFormSides'
const MOVE_ORDER = { update: 'You need permission to update the linked purchase order.' }
const MOVE_ITEMS = { update: 'You need permission to update the receiving items.' }
const SETTLE_PARENT = { SettleItems: 'You are not allowed to settle this receiving.' }
const INFERRED_FROM = [APPROVED, SENT, ACKNOWLEDGED]
const EMPTY_COMPLETION = { ProgressCompletedAt: '', ProgressCompletedBy: '' }
const EMPTY_CONFIRMATION = { ProgressConfirmedAt: '', ProgressConfirmedBy: '', ProgressConfirmedComment: '' }
const invalid = message => [{ valid: false, message }]
const text = value => String(value ?? '').trim()
const updateItems = records => ({ resource: ITEMS_RESOURCE, many: true, records, permissions: MOVE_ITEMS })

function completionStamp (actorName) {
  const { ProgressCompletedAt, ProgressCompletedBy } = stampFields('ProgressCompleted', actorName)
  return { ProgressCompletedAt, ProgressCompletedBy }
}

function currentPOFields (order) {
  return {
    PurchaseOrderCode: order?.Code || '', SupplierCode: order?.SupplierCode || '', WarehouseCode: order?.ShipToWarehouseCode || '',
    ProcurementCodes: parseCodes(order?.ProcurementCodes || order?.ProcurementCode).join(',')
  }
}

export function receivingSaveSources (source, orderCode, receivingCode) {
  const order = source.getPurchaseOrder(orderCode)
  const fields = currentPOFields(order)
  return [
    order?.Progress, order?.Status, fields.SupplierCode, fields.WarehouseCode, fields.ProcurementCodes,
    source.getReceiving(receivingCode)?.Progress,
    ...parseCodes(fields.ProcurementCodes).map(code => source.getProcurement(code)?.Progress),
    ...source.orderItemsOf(order?.Code).map(line => [
      line.Code, line.Quantity, line.SKU, line.UOM, source.balanceOf(line, receivingCode).confirmedAccepted
    ])
  ]
}

function fullOrderCoverage (lines, source, exceptCode, incoming = []) {
  const additions = new Map()
  for (const row of incoming) {
    const code = row.PurchaseOrderItemCode
    additions.set(code, (additions.get(code) || 0) + acceptedQty(row))
  }
  return lines.length > 0 && lines.every(line => {
    const { confirmedAccepted, ordered } = source.balanceOf(line, exceptCode)
    return confirmedAccepted + (additions.get(line.Code) || 0) >= ordered
  })
}

function orderAdvanceNode ({ order, source, receivingCode, rows, confirm, actorName }) {
  const current = orderProgress(order)
  const infer = INFERRED_FROM.includes(current)
  const finish = confirm && fullOrderCoverage(source.orderItemsOf(order.Code), source, receivingCode, rows)
  if (!infer && !finish) return null
  const inferred = stampFields('ProgressSupplierConfirmed', actorName, '')
  inferred.ProgressSupplierConfirmedComment = receivingCode
    ? `Inferred from receiving ${receivingCode}`
    : batchRefList(`${RESOURCE_NAME}.latest.code`, ['Inferred from receiving'], ' — ')
  const fields = Object.fromEntries(Object.entries(inferred).filter(([key]) => infer || !text(order[key])))
  if (finish) {
    const { ProgressReceivedAt, ProgressReceivedBy } = stampFields('ProgressReceived', actorName)
    Object.assign(fields, { ProgressReceivedAt, ProgressReceivedBy })
  }
  return {
    resource: ORDERS, code: order.Code,
    record: { Progress: finish ? RECEIVED : SUPPLIER_CONFIRMED, ...fields }, permissions: MOVE_ORDER
  }
}

function procurementNodes (codes, source, receivingCode = '') {
  return [...new Set(parseCodes(codes))].map(code => {
    const row = source.getProcurement(code)
    if (!isActiveRow(row)) return null
    let node
    if (!receivingCode && procurementProgress(row) === PO_ISSUED) node = buildProcurementProgressNode(row, GOODS_RECEIVING)
    else if (receivingCode && procurementProgress(row) === GOODS_RECEIVING && !source.hasOtherReceiving(code, receivingCode)) {
      node = buildProcurementRollbackNode(row, PO_ISSUED)
    }
    return node && { ...node, role: code }
  }).filter(Boolean)
}

function confirmedItems (rows, actorName) {
  return rows.map(row => completesOnConfirm(row) ? { ...row, Progress: COMPLETED, ...completionStamp(actorName) } : row)
}

function confirmedHeader (rows, actorName, comment) {
  const Progress = confirmedReceivingProgress(rows)
  return {
    Progress, ...stampFields('ProgressConfirmed', actorName, comment),
    ...(Progress === COMPLETED ? completionStamp(actorName) : EMPTY_COMPLETION)
  }
}

function itemRecords (entries, orderItems, saved) {
  const lineByCode = new Map(orderItems.map(line => [line.Code, line]))
  const savedCodes = new Set(saved.map(row => row.Code))
  const kept = new Set()
  const rows = []
  for (const entry of entries.filter(isEnteredItem)) {
    const line = lineByCode.get(entry.PurchaseOrderItemCode)
    if (!line) continue
    const update = savedCodes.has(entry.Code)
    if (update) kept.add(entry.Code)
    rows.push(resourceRow(ITEMS_RESOURCE, {
      ...(update ? { Code: entry.Code } : {}), _action: update ? 'update' : 'create',
      PurchaseOrderItemCode: line.Code, SKU: line.SKU, UOM: line.UOM,
      Type: entry.Type, Resolution: entry.Resolution, Quantity: Number(entry.Quantity), Comment: text(entry.Comment),
      Status: 'Active', Progress: PENDING
    }))
  }
  for (const row of saved) {
    if (!kept.has(row.Code)) rows.push({ Code: row.Code, _action: 'deactivate' })
  }
  return rows
}

export function buildPOReceivingSaveNodes ({
  record, entries = [], receiving, source, actorName = '', confirmOnCreate = false, comment = ''
}) {
  if (receiving && !isEditable(receiving)) return invalid('Only draft receivings can be edited.')
  const order = source.getPurchaseOrder(receiving?.PurchaseOrderCode || record?.PurchaseOrderCode)
  const lines = source.orderItemsOf(order?.Code)
  const error = receivingDraftErrors(record, entries, order, lines).message
  if (error) return invalid(error)
  const confirm = !receiving && confirmOnCreate
  const saved = receiving ? source.itemsOf(receiving.Code) : []
  const rows = itemRecords(entries, lines, saved)
  const items = confirm ? confirmedItems(rows, actorName) : rows
  const details = currentPOFields(order)
  const header = resourceRow(RESOURCE_NAME, details, {
    Date: record.Date, SupplierReference: record.SupplierReference || '', Remarks: record.Remarks || '',
    Username: receiving?.Username || actorName, Progress: DRAFT
  }, confirm ? confirmedHeader(items, actorName, comment) : { ...EMPTY_CONFIRMATION, ...EMPTY_COMPLETION })
  const primary = {
    resource: RESOURCE_NAME, code: receiving?.Code || null, record: header,
    permissions: {
      [receiving ? 'update' : 'create']: 'You are not allowed to save this receiving.',
      ...(confirm ? { Confirm: 'You are not allowed to confirm receivings.' } : {})
    },
    children: [{ resource: ITEMS_RESOURCE, records: items }]
  }
  const po = orderAdvanceNode({ order, source, receivingCode: receiving?.Code, rows: items, confirm, actorName })
  return [primary, po, ...procurementNodes(details.ProcurementCodes, source)].filter(Boolean)
}

export function buildPOReceivingConfirmNodes ({ receiving, source, actorName = '', comment = '' }) {
  if (!canConfirm(receiving)) return invalid('Only draft receivings can be confirmed.')
  const order = source.getPurchaseOrder(receiving.PurchaseOrderCode)
  const existing = source.itemsOf(receiving.Code)
  const error = receivingDraftErrors({ Date: toDateOnly(receiving.Date) }, existing, order, source.orderItemsOf(order?.Code)).message
  if (error) return invalid(error)
  const items = confirmedItems(existing, actorName)
  const updates = items.filter((row, index) => row !== existing[index]).map(row => ({
    Code: row.Code, Progress: row.Progress, ProgressCompletedAt: row.ProgressCompletedAt, ProgressCompletedBy: row.ProgressCompletedBy
  }))
  const { Progress, ...fields } = confirmedHeader(items, actorName, comment)
  const primary = {
    resource: RESOURCE_NAME, actions: [{ action: 'Confirm', code: receiving.Code, columnValue: Progress, data: { fields } }],
    permissions: { Confirm: 'You are not allowed to confirm this receiving.' },
    successMsg: 'Receiving confirmed.'
  }
  return [
    primary, updates.length && updateItems(updates),
    orderAdvanceNode({ order, source, receivingCode: receiving.Code, rows: items, confirm: true, actorName }),
    ...procurementNodes(currentPOFields(order).ProcurementCodes, source)
  ].filter(Boolean)
}

export function cancelBlocker (receiving, source) {
  if (!canCancel(receiving)) return 'This receiving cannot be cancelled at its current step.'
  if (source.itemsOf(receiving.Code).some(row => [IN_PROGRESS, COMPLETED].includes(progressOf(row)))) {
    return 'An item has already started or finished settlement.'
  }
  return ''
}

export function buildPOReceivingCancelNodes ({ receiving, source, actorName = '', comment = '' }) {
  const blocker = cancelBlocker(receiving, source)
  if (blocker || !text(comment)) return invalid(blocker || 'Enter a cancellation reason.')
  const order = source.getPurchaseOrder(receiving.PurchaseOrderCode)
  if (!order) return invalid('The linked purchase order must be available to cancel this receiving.')
  const primary = {
    resource: RESOURCE_NAME,
    actions: [{
      action: 'Cancel', code: receiving.Code, columnValue: CANCELLED,
      data: { fields: stampFields('ProgressCancelled', actorName, comment) }
    }],
    permissions: { Cancel: 'You are not allowed to cancel this receiving.' },
    successMsg: 'Receiving cancelled.'
  }
  const lines = source.itemsOf(receiving.Code).map(row => ({ Code: row.Code, Progress: CANCELLED }))
  const rollback = isActiveOrder(order) && orderProgress(order) === RECEIVED && progressOf(receiving) !== DRAFT &&
    !fullOrderCoverage(source.orderItemsOf(order.Code), source, receiving.Code)
  return [
    primary, lines.length && updateItems(lines), rollback && {
      resource: ORDERS, code: order.Code, permissions: MOVE_ORDER,
      record: { Progress: SUPPLIER_CONFIRMED, ProgressReceivedAt: '', ProgressReceivedBy: '' }
    },
    ...procurementNodes(receiving.ProcurementCodes, source, receiving.Code)
  ].filter(Boolean)
}

export function buildReceivingItemsSettlementNodes ({
  receiving, itemCodes = [], action, comment = '', source, actorName = ''
}) {
  if (!canSettle(receiving)) return invalid('Select a receiving that is open for settlement.')
  const rule = SETTLEMENT_ACTIONS[action]
  const codes = new Set(itemCodes)
  const items = source.itemsOf(receiving.Code)
  const selected = items.filter(row => codes.has(row.Code))
  if (!rule || !codes.size || selected.length !== codes.size ||
    selected.some(row => !canSettleItem(row, rule) || settlementKey(row) !== settlementKey(selected[0]))) {
    return invalid('Select items that can use the same settlement action.')
  }
  const fields = stampFields(ITEM_PROGRESS_META[rule.to].stamp, actorName, comment)
  const changes = {
    resource: ITEMS_RESOURCE, permissions: { [action]: 'You are not allowed to use this item action.' },
    actions: selected.map(row => ({ action, code: row.Code, columnValue: rule.to, data: { fields } })),
    successMsg: 'Receiving items updated.'
  }
  const current = progressOf(receiving)
  const Progress = computeReceivingProgress(items.map(row => codes.has(row.Code)
    ? { Status: row.Status, Progress: rule.to } : row), current)
  const parent = { resource: RESOURCE_NAME, code: receiving.Code, permissions: { ...SETTLE_PARENT } }
  if (Progress !== current) {
    parent.permissions.update = 'You are not allowed to update this receiving.'
    parent.record = { Progress, ...(Progress === COMPLETED ? completionStamp(actorName) : {}) }
  }
  return [changes, parent]
}

export function validatePOReceivingPage (api, source, step = 3) {
  const record = api.getRecord(null, RESOURCE_NAME)
  const order = source.getPurchaseOrder(record?.PurchaseOrderCode)
  const entries = api.getControls(FORM_ENTRIES, [], RESOURCE_NAME)
  return receivingDraftErrors(record, entries, order, source.orderItemsOf(order?.Code), step)
}

export function buildPOReceivingInitNodes ({ receiving, orderCode, actorName, source, confirmOnCreate }) {
  const selected = source.getPurchaseOrder(receiving?.PurchaseOrderCode || orderCode)
  const initialOrder = receiving || canReceive(selected) ? selected : null
  const record = resourceRow(RESOURCE_NAME, currentPOFields(initialOrder), {
    Date: toDateOnly(receiving?.Date || new Date()), Username: receiving?.Username || actorName,
    Remarks: receiving?.Remarks || '', SupplierReference: receiving?.SupplierReference || ''
  })
  if (receiving) record.PurchaseOrderCode = receiving.PurchaseOrderCode

  const get = (api, key, fallback) => api.getControls(key, fallback, RESOURCE_NAME)
  const sync = (_, api) => {
    const draft = api.getRecord(null, RESOURCE_NAME)
    const entries = get(api, FORM_ENTRIES, [])
    const confirm = get(api, CONFIRM_ON_CREATE, false)
    const comment = get(api, CONFIRMATION_COMMENT, '')
    const previous = get(api, FORM_SIDES, [])
    for (const node of previous) api.removeNode(node)
    api.setControls(FORM_SIDES, [], RESOURCE_NAME)

    const current = receiving && (source.getReceiving(receiving.Code) || receiving)
    const nodes = buildPOReceivingSaveNodes({
      record: draft, entries, receiving: current, source, actorName, confirmOnCreate: confirm, comment
    })
    if (!nodes[0]?.resource) {
      api.updateResource(RESOURCE_NAME, { children: [{ resource: ITEMS_RESOURCE, records: [] }] })
      api.setControls(FORM_GATE, nodes[0]?.message || '', RESOURCE_NAME)
      return
    }
    const [primary, ...cascade] = nodes
    const result = api.applyNodes([{ ...primary, merge: true }, ...cascade])
    api.setControls(FORM_GATE, result.message || '', RESOURCE_NAME)
    if (result.valid) api.setControls(FORM_SIDES, cascade.map(({ resource, role }) => ({ resource, role })), RESOURCE_NAME)
  }
  const defaultQty = row => source.balanceOf(row).remaining
  const setOrder = (code, api) => {
    const order = source.getPurchaseOrder(code)
    const { PurchaseOrderCode: _, ...details } = currentPOFields(order)
    for (const [key, value] of Object.entries(details)) api.setRecord(key, value, RESOURCE_NAME)
    api.setControls(FORM_ENTRIES, seedInspectionEntries(source.orderItemsOf(order?.Code), [], defaultQty), RESOURCE_NAME)
    sync(null, api)
  }
  const orderItems = source.orderItemsOf(record.PurchaseOrderCode)
  const entries = receiving
    ? seedInspectionEntries(orderItems, source.itemsOf(receiving.Code))
    : seedInspectionEntries(orderItems, [], defaultQty)
  return [{
    resource: RESOURCE_NAME, code: receiving?.Code || null, record,
    permissions: { [receiving ? 'update' : 'create']: 'You are not allowed to save this receiving.' },
    controls: { [FORM_ENTRIES]: entries, [CONFIRM_ON_CREATE]: !receiving && Boolean(confirmOnCreate), [CONFIRMATION_COMMENT]: '' },
    derive: [
      ...(!receiving ? [{
        on: { resource: RESOURCE_NAME, record: 'PurchaseOrderCode' }, immediate: false, handler: setOrder
      }] : []),
      ...[FORM_ENTRIES, CONFIRM_ON_CREATE, CONFIRMATION_COMMENT, FORM_SOURCE_CHANGED].map(control => ({
        on: { resource: RESOURCE_NAME, control }, immediate: control === FORM_ENTRIES, handler: sync
      })),
      { on: { resource: RESOURCE_NAME, record: 'Date' }, immediate: false, handler: sync }
    ]
  }]
}
