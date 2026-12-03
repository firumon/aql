import { isBatchRef, textOrRef } from 'src/utils/appHelpers'
import { toDateTime24 } from 'src/utils/dateHelpers'

export const RESOURCE_NAME = 'StockMovements'
export const WAREHOUSE_STORAGES = 'WarehouseStorages'
export const DEFAULT_STORAGE = '_default'

export const STOCK_REFERENCE = {
  RESTOCK: 'OutletRestock',
  RETURN: 'OutletReturn',
  PURCHASE: 'Purchase',
  PURCHASE_CANCEL: 'PurchaseCancel'
}

export const OUT_OF_WAREHOUSE = -1
export const INTO_WAREHOUSE = 1

const text = (value) => (value == null ? '' : String(value).trim())
const num = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}
const today = () => toDateTime24(new Date()).slice(0, 10)

export function stockMovementRow ({
  warehouseCode = '',
  storageName = '',
  sku = '',
  qty = 0,
  direction = OUT_OF_WAREHOUSE,
  referenceType = STOCK_REFERENCE.RESTOCK,
  referenceCode = '',
  referenceItemCode = '',
  includeReferenceItemCode = false,
  notes,
  movementDate = ''
} = {}) {
  return {
    WarehouseCode: text(warehouseCode),
    StorageName: text(storageName) || DEFAULT_STORAGE,
    SKU: text(sku),
    QtyChange: Math.abs(num(qty)) * (direction < 0 ? -1 : 1),
    ReferenceType: text(referenceType),
    ReferenceCode: textOrRef(referenceCode),
    ...(includeReferenceItemCode || isBatchRef(referenceItemCode) || text(referenceItemCode) ? { ReferenceItemCode: textOrRef(referenceItemCode) } : {}),
    ...(notes === undefined ? {} : { Notes: text(notes) }),
    MovementDate: text(movementDate) || today(),
    Status: 'Active'
  }
}

export function stockMovementPermissions () {
  return { create: 'You are not allowed to move warehouse stock.' }
}

export function buildStockMovementNodes (rows = []) {
  const records = (Array.isArray(rows) ? rows : []).filter(Boolean)
  if (!records.length) return []
  return [{
    resource: RESOURCE_NAME,
    many: true,
    records,
    permissions: stockMovementPermissions(),
    reload: [WAREHOUSE_STORAGES]
  }]
}

export function stockMovementsNode (items = [], {
  warehouseCode = '',
  referenceCode = '',
  referenceType = STOCK_REFERENCE.RESTOCK,
  referenceItemCode,
  notes,
  direction = OUT_OF_WAREHOUSE,
  movementDate = ''
} = {}) {
  const records = (Array.isArray(items) ? items : []).map((row) => stockMovementRow({
    warehouseCode,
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
    many: true,
    records,
    reload: [WAREHOUSE_STORAGES],
    permissions: stockMovementPermissions()
  }
}

export function buildStockMovementNode (row) {
  if (!row) return null
  return {
    resource: RESOURCE_NAME,
    record: row,
    permissions: stockMovementPermissions(),
    reload: [WAREHOUSE_STORAGES]
  }
}

export function useStockMovementPayload () {
  return {
    RESOURCE_NAME,
    STOCK_REFERENCE,
    OUT_OF_WAREHOUSE,
    INTO_WAREHOUSE,
    DEFAULT_STORAGE,
    stockMovementRow,
    stockMovementsNode,
    stockMovementPermissions,
    buildStockMovementNodes,
    buildStockMovementNode
  }
}
