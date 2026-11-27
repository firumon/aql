import { textOrRef } from 'src/utils/appHelpers'
import { toDateOnly } from 'src/utils/dateHelpers'

export const RESOURCE_NAME = 'OutletMovements'
export const OUTLET_STORAGES = 'OutletStorages'
export const DEFAULT_STORAGE = '_default'

export const OUTLET_REFERENCE = {
  CONSUMPTION: 'Consumption',
  RESTOCK_DELIVERY: 'RestockDelivery',
  RETURN: 'OutletReturn'
}

export const OUTLET_ROLE = { SALE: 'sale', DELIVERY: 'delivery' }

export const OFF_THE_SHELF = -1
export const ONTO_THE_SHELF = 1

const text = (value) => (value == null ? '' : String(value).trim())
const num = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}
const today = () => toDateOnly(new Date())
const isActive = (row) => row && text(row.Status || 'Active') === 'Active'

export function outletMovementRow ({
  outletCode = '',
  storageName = '',
  sku = '',
  qty = 0,
  direction = OFF_THE_SHELF,
  referenceType = OUTLET_REFERENCE.CONSUMPTION,
  referenceCode = '',
  referenceItemCode = '',
  includeReferenceItemCode = false,
  notes,
  movementDate = ''
} = {}) {
  return {
    OutletCode: text(outletCode),
    StorageName: text(storageName) || DEFAULT_STORAGE,
    SKU: text(sku),
    QtyChange: Math.abs(num(qty)) * (direction < 0 ? -1 : 1),
    ReferenceType: text(referenceType),
    ReferenceCode: textOrRef(referenceCode),
    ...(includeReferenceItemCode || text(referenceItemCode) ? { ReferenceItemCode: text(referenceItemCode) } : {}),
    ...(notes === undefined ? {} : { Notes: text(notes) }),
    MovementDate: text(movementDate) || today(),
    Status: 'Active'
  }
}

export function outletMovementPermissions () {
  return { create: 'You are not allowed to move outlet stock.' }
}

export function buildOutletMovementNodes (rows = []) {
  const records = (Array.isArray(rows) ? rows : []).filter(Boolean)
  if (!records.length) return []
  return [{
    resource: RESOURCE_NAME,
    many: true,
    records,
    permissions: outletMovementPermissions(),
    reload: [OUTLET_STORAGES]
  }]
}

export function outletMovementsNode (items = [], {
  outletCode = '',
  referenceCode = '',
  referenceType = OUTLET_REFERENCE.RESTOCK_DELIVERY,
  referenceItemCode,
  notes,
  direction = ONTO_THE_SHELF,
  movementDate = '',
  role = ''
} = {}) {
  const records = (Array.isArray(items) ? items : []).map((row) => outletMovementRow({
    outletCode,
    storageName: row?.StorageName,
    sku: row?.SKU,
    qty: row?.Quantity ?? row?.Qty,
    direction,
    referenceType,
    referenceCode,
    referenceItemCode: row?.ReferenceItemCode ?? referenceItemCode,
    notes: row?.Notes ?? notes,
    movementDate
  })).filter(Boolean)

  if (!records.length) return null
  return {
    resource: RESOURCE_NAME,
    ...(text(role) ? { role: text(role) } : {}),
    many: true,
    records,
    reload: [OUTLET_STORAGES],
    permissions: outletMovementPermissions()
  }
}

export function buildOutletMovementNode (row) {
  if (!row) return null
  return {
    resource: RESOURCE_NAME,
    record: row,
    permissions: outletMovementPermissions(),
    reload: [OUTLET_STORAGES]
  }
}

export function outletDeltaMovementAddress (position) {
  return { resource: RESOURCE_NAME, role: `edit:${position}` }
}

export function buildOutletDeltaMovementNodes (changes = [], {
  outletCode = '', referenceType = OUTLET_REFERENCE.CONSUMPTION, referenceCode = '', notes, movementDate = today()
} = {}) {
  const nodes = []
  for (const { sku, storageName, from, to, referenceItemCode, qtyChange = num(from) - num(to) } of changes) {
    const qty = num(qtyChange)
    if (!qty) continue
    const row = outletMovementRow({
      outletCode, storageName, sku, qty, referenceType, referenceCode, referenceItemCode, notes, movementDate,
      direction: qty > 0 ? ONTO_THE_SHELF : OFF_THE_SHELF,
      includeReferenceItemCode: true
    })
    nodes.push({ ...buildOutletMovementNode(row), ...outletDeltaMovementAddress(nodes.length) })
  }
  return nodes
}

export function outletMovementRowsFor (movements = [], referenceType, referenceCode) {
  const code = text(referenceCode)
  const type = text(referenceType)
  if (!code) return []
  return movements.filter((row) => text(row?.ReferenceType) === type && text(row?.ReferenceCode) === code)
}

export function outletMovementStorageBySku (movements = [], referenceType, referenceCode) {
  const originalBySku = new Map()
  for (const row of outletMovementRowsFor(movements, referenceType, referenceCode)) {
    const sku = text(row.SKU)
    if (!sku || !isActive(row) || num(row.QtyChange) >= 0) continue
    const at = num(row.CreatedAt) || Infinity
    if (!originalBySku.has(sku) || at < originalBySku.get(sku).at) {
      originalBySku.set(sku, { at, storageName: text(row.StorageName) || DEFAULT_STORAGE })
    }
  }
  return new Map([...originalBySku].map(([sku, row]) => [sku, row.storageName]))
}

export function restorableOutletMovementLines (movements = [], referenceType, referenceCode) {
  const balances = new Map()
  for (const row of outletMovementRowsFor(movements, referenceType, referenceCode)) {
    const sku = text(row.SKU)
    if (!sku || !isActive(row)) continue
    const storageName = text(row.StorageName) || DEFAULT_STORAGE
    const key = JSON.stringify([sku, storageName])
    const net = (balances.get(key)?.net || 0) + num(row.QtyChange)
    balances.set(key, { sku, storageName, net })
  }
  return [...balances.values()]
    .map(({ sku, storageName, net }) => ({ sku, storageName, qty: Math.max(0, -net) }))
    .filter((line) => line.qty > 0)
}

export function useOutletMovementPayload () {
  return {
    RESOURCE_NAME,
    OUTLET_REFERENCE,
    OUTLET_ROLE,
    OFF_THE_SHELF,
    ONTO_THE_SHELF,
    DEFAULT_STORAGE,
    outletMovementRow,
    outletMovementsNode,
    outletMovementPermissions,
    buildOutletMovementNodes,
    buildOutletMovementNode,
    outletDeltaMovementAddress,
    buildOutletDeltaMovementNodes,
    outletMovementRowsFor,
    outletMovementStorageBySku,
    restorableOutletMovementLines
  }
}
