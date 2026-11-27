import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { textOrRef } from 'src/utils/appHelpers'
import { toDateTime24 } from 'src/utils/dateHelpers'
import {
  buildConsumptionItemEditNodes,
  consumptionEditDraftItems,
  consumptionEditItemChanges
} from 'src/_resource/Operation/OutletConsumptionItems/composables/useConsumptionItemPayload'
import {
  buildOutletDeltaMovementNodes,
  DEFAULT_STORAGE,
  OUTLET_REFERENCE,
  outletDeltaMovementAddress,
  outletMovementStorageBySku
} from 'src/_resource/Operation/OutletMovements/composables/useOutletMovementPayload'
import { editability } from './useConsumptionProgress'
import { toNumber } from './useConsumptionStock'

const RESOURCE_NAME = 'OutletConsumptions'
const UPDATE_PERMISSION = { update: 'You are not allowed to update this consumption.' }

export const CONSUMPTION_EDIT_CONTROL = { ITEMS: 'editItems', COMMENT: 'editComment' }

export function parseEditHistory (raw) {
  if (typeof raw !== 'string' || !raw.trim()) return []
  try {
    const entries = JSON.parse(raw)
    return Array.isArray(entries) ? entries : []
  } catch {
    return []
  }
}

export function appendEditHistory (existingRaw, { by, comment, changes = [], at = new Date() } = {}) {
  return JSON.stringify([...parseEditHistory(existingRaw), {
    at: toDateTime24(at),
    by: textOrRef(by),
    comment: textOrRef(comment),
    changes: changes.filter(({ from, to }) => from !== to).map(({ sku, from, to }) => ({ sku, from, to }))
  }])
}

export function liveShelfQty (liveStock, oldQty, newQty) {
  return toNumber(liveStock) + (toNumber(oldQty) - toNumber(newQty))
}

export function maxEditableQty (liveStock, oldQty) {
  return toNumber(oldQty) + Math.max(0, toNumber(liveStock))
}

function editProblem (row, options, changes) {
  const { allowed, reason } = editability(row, options)
  if (!allowed) return reason
  if (!textOrRef(row.Code) || !textOrRef(row.OutletCode)) return 'This consumption could not be found.'

  const { draftItems = [], liveStockBySku, comment } = options
  const seen = new Set()
  let hasItems = false
  for (const item of draftItems) {
    const sku = textOrRef(item?.SKU)
    const qty = Number(item?.Qty)
    if (!sku) return 'Every item needs a SKU.'
    if (seen.has(sku)) return `${sku} appears more than once.`
    if (!Number.isFinite(qty) || qty < 0) return `Enter a quantity of zero or more for ${sku}.`
    seen.add(sku)
    if (qty > 0) hasItems = true
  }
  if (!hasItems) return 'Keep at least one item. Use Cancel Consumption to remove all items.'

  for (const { sku, from, to } of changes) {
    const extraNeeded = to - from
    const liveStock = toNumber(liveStockBySku?.get(sku))
    if (extraNeeded > 0 && extraNeeded > liveStock) return `There is not enough stock for ${sku}.`
  }
  if (!changes.length) return 'Change at least one quantity.'
  if (!textOrRef(comment)) return 'Enter a reason for the edit.'
  return ''
}

export function validateConsumptionEditDraft (row, options = {}) {
  const changes = consumptionEditItemChanges(row?.Code, options.items, options.draftItems)
  return editProblem(row, options, changes)
}

export function buildConsumptionEditMovementNodes (row, changes = [], { movements, comment } = {}) {
  const referenceType = OUTLET_REFERENCE.CONSUMPTION
  const referenceCode = textOrRef(row?.Code)
  const storageBySku = outletMovementStorageBySku(movements, referenceType, referenceCode)
  return buildOutletDeltaMovementNodes(changes.map(({ sku, from, to, itemCode }) => ({
    sku, from, to, referenceItemCode: itemCode,
    storageName: storageBySku.get(sku) || DEFAULT_STORAGE
  })), { outletCode: row?.OutletCode, referenceType, referenceCode, notes: textOrRef(comment) })
}

export function buildConsumptionEditNodes (row, options = {}) {
  const code = textOrRef(row?.Code)
  const changes = consumptionEditItemChanges(code, options.items, options.draftItems)
  const message = editProblem(row, options, changes)
  if (message) return [{ valid: false, message }]

  const { actorName, comment, at } = options
  const children = buildConsumptionItemEditNodes(code, changes)
  return [{
    resource: RESOURCE_NAME,
    code,
    record: { EditHistory: appendEditHistory(row.EditHistory, { by: actorName, comment, changes, at }) },
    children,
    permissions: UPDATE_PERMISSION
  }, ...buildConsumptionEditMovementNodes(row, changes, options)]
}

export function consumptionEditDerivations (row, options = {}) {
  const code = textOrRef(row?.Code)

  const rebuild = (_value, pageState) => {
    const draftItems = pageState.getControls(CONSUMPTION_EDIT_CONTROL.ITEMS, [], RESOURCE_NAME)
    const comment = pageState.getControls(CONSUMPTION_EDIT_CONTROL.COMMENT, '', RESOURCE_NAME)
    const [parent, ...movements] = buildConsumptionEditNodes(row, { ...options, draftItems, comment })
    let applied = false

    if (parent.valid !== false) {
      const { requiredHeaders } = useResourceConfig(RESOURCE_NAME)
      const savedFields = Object.fromEntries(requiredHeaders.value.map((header) => [header, row[header]]))
      // Page state checks required fields on updates too. Send only EditHistory to GAS.
      const liveParent = {
        ...parent,
        record: { ...savedFields, CreatedBy: row.CreatedBy, AccessRegion: row.AccessRegion, ...parent.record },
        payload: { data: parent.record }
      }
      applied = pageState.applyNodes([liveParent, ...movements]).valid
    }

    if (!applied) pageState.applyNodes({ resource: RESOURCE_NAME, code })
    for (let index = applied ? movements.length : 0; ; index++) {
      const { resource, role } = outletDeltaMovementAddress(index)
      if (!pageState.removeNode(resource, role)) break
    }
  }

  return Object.values(CONSUMPTION_EDIT_CONTROL).map((control) => ({
    key: `consumptionEdit:${control}`,
    on: { resource: RESOURCE_NAME, control },
    immediate: false,
    handler: rebuild
  }))
}

export function buildConsumptionEditInitNodes (row, options = {}) {
  const { allowed, reason } = editability(row, options)
  if (!allowed) return [{ valid: false, message: reason }]
  const code = textOrRef(row.Code)
  if (!code || !textOrRef(row.OutletCode)) return [{ valid: false, message: 'This consumption could not be found.' }]

  return [{
    resource: RESOURCE_NAME,
    code,
    controls: {
      [CONSUMPTION_EDIT_CONTROL.ITEMS]: consumptionEditDraftItems(code, options.items),
      [CONSUMPTION_EDIT_CONTROL.COMMENT]: ''
    },
    derive: consumptionEditDerivations(row, options),
    permissions: UPDATE_PERMISSION
  }]
}

export function useConsumptionEdit () {
  return {
    CONSUMPTION_EDIT_CONTROL,
    parseEditHistory,
    appendEditHistory,
    liveShelfQty,
    maxEditableQty,
    validateConsumptionEditDraft,
    buildConsumptionEditMovementNodes,
    buildConsumptionEditNodes,
    consumptionEditDerivations,
    buildConsumptionEditInitNodes
  }
}
