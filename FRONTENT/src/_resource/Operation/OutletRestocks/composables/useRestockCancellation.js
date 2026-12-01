import {
  CANCELLED,
  DELIVERED,
  ITEM_ALLOCATED,
  ITEM_CANCELLED,
  ITEM_PENDING,
  TERMINAL_STATES,
  progressOf
} from './useRestockProgress'

import { stampFields } from 'src/utils/workflowStamp'

import {
  INTO_WAREHOUSE, STOCK_REFERENCE, stockMovementRow, buildStockMovementNodes
} from 'src/_resource/Operation/StockMovements/composables/useStockMovementPayload'
import {
  OFF_THE_SHELF, OUTLET_REFERENCE, outletMovementRow, buildOutletMovementNodes
} from 'src/_resource/Operation/OutletMovements/composables/useOutletMovementPayload'

const text = (value) => (value == null ? '' : String(value).trim())
const num = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}
const asRow = (value) => (value && typeof value === 'object' ? value : {})
const asList = (value) => (Array.isArray(value) ? value : [])
const isActive = (value) => text(asRow(value).Status || 'Active') === 'Active'
const itemProgressOf = (value) => text(asRow(value).Progress) || ITEM_PENDING

export const CANCEL_REASON = 'CancelReason'

export const CANCELLABLE_ITEM_PROGRESS = [ITEM_PENDING, ITEM_ALLOCATED]

export function isCancellable (record) {
  const progress = progressOf(record)
  return !!progress && !TERMINAL_STATES.includes(progress)
}

export function cancellability (record) {
  const progress = progressOf(record)
  if (!progress) return { allowed: false, reason: 'This restock request could not be loaded.' }
  if (progress === DELIVERED) return { allowed: false, reason: 'It has already been fully delivered.' }
  if (progress === CANCELLED) return { allowed: false, reason: 'It has already been cancelled.' }
  if (TERMINAL_STATES.includes(progress)) return { allowed: false, reason: 'It has already been closed.' }
  return { allowed: true, reason: '' }
}

export function activeItemsOf (rows = [], restockCode = '') {
  const parentCode = text(restockCode)
  return asList(rows)
    .map(asRow)
    .filter((entry) => text(entry.Code) && isActive(entry))
    .filter((entry) => !parentCode || text(entry.OutletRestockCode) === parentCode)
}

export function cancellableItems (rows = [], restockCode = '') {
  return activeItemsOf(rows, restockCode)
    .filter((entry) => CANCELLABLE_ITEM_PROGRESS.includes(itemProgressOf(entry)))
}

export function deliveredItems (rows = [], restockCode = '') {
  return activeItemsOf(rows, restockCode)
    .filter((entry) => progressOf(entry) === DELIVERED)
}

export function returnableItems (rows = [], restockCode = '') {
  return cancellableItems(rows, restockCode)
    .filter((entry) => itemProgressOf(entry) === ITEM_ALLOCATED)
}

export function restockCancellationPreview (record = {}, rows = []) {
  const parent = asRow(record)
  const code = text(parent.Code)
  const returning = returnableItems(rows, code)
  const cancelling = cancellableItems(rows, code)
  const delivered = deliveredItems(rows, code)
  return {
    gate: cancellability(parent),
    returning,
    releasing: cancelling.filter((entry) => itemProgressOf(entry) !== ITEM_ALLOCATED),
    delivered,
    returnedQty: returning.reduce((sum, entry) => sum + Math.abs(num(entry.Quantity)), 0),
    nextProgress: nextProgressAfterCancellation(rows, code)
  }
}

export function nextProgressAfterCancellation (rows = [], restockCode = '') {
  return deliveredItems(rows, restockCode).length ? DELIVERED : CANCELLED
}

export function buildRestockCancellationNodes (restock = {}, rows = [], actorName = '', comment = '') {
  const parent = asRow(restock)
  const parentCode = text(parent.Code)
  if (!parentCode) return [{ valid: false, message: 'This restock request could not be loaded.' }]

  const returning = returnableItems(rows, parentCode)
  const cancelling = cancellableItems(rows, parentCode)

  const nodes = []

  if (returning.length) {
    nodes.push(...buildStockMovementNodes(returning.map((entry) => stockMovementRow({
      warehouseCode: entry.WarehouseCode,
      storageName: entry.StorageName,
      sku: entry.SKU,
      qty: entry.Quantity,
      direction: INTO_WAREHOUSE,
      referenceType: STOCK_REFERENCE.RESTOCK,
      referenceCode: entry.Code || parentCode
    }))))
  }

  if (cancelling.length) {
    nodes.push({
      resource: 'OutletRestockItems',
      many: true,
      records: cancelling.map((entry) => ({
        Code: text(entry.Code),
        Progress: ITEM_CANCELLED,
        ...stampFields('ProgressCancelled', actorName, comment),
        Status: 'Active'
      })),
      permissions: { update: 'You are not allowed to change restock items.' }
    })
  }

  nodes.push({
    resource: 'OutletRestocks',
    code: parentCode,
    record: {
      Progress: nextProgressAfterCancellation(rows, parentCode),
      ...stampFields('ProgressCancelled', actorName, comment)
    },
    permissions: { cancel: 'You are not allowed to cancel this restock request.' },
    successMsg: returning.length ? 'Restock cancelled and warehouse stock returned.' : 'Restock cancelled.'
  })

  return nodes
}

export function restockForceCancellationPreview (restock, rows, stockOf) {
  const parent = asRow(restock)
  const parentCode = text(parent.Code)
  const outletCode = text(parent.OutletCode)
  const blocked = (message) => ({ message, items: [], skus: [] })
  if (!parentCode) return blocked('This restock could not be loaded.')
  if (!isActive(parent) || progressOf(parent) !== DELIVERED) {
    return blocked('Only an active, delivered restock can be force cancelled.')
  }

  const items = deliveredItems(rows, parentCode)
  if (!items.length) return blocked('This restock has no active delivered items.')
  if (!outletCode) return blocked('This restock has no outlet.')

  const quantities = new Map()
  for (const item of items) {
    const sku = text(item.SKU)
    const qty = Math.abs(num(item.Quantity))
    if (!sku || !text(item.WarehouseCode) || !qty) {
      return blocked('A delivered item is missing its SKU, warehouse, or quantity.')
    }
    quantities.set(sku, (quantities.get(sku) || 0) + qty)
  }

  if (!stockOf) return blocked('Outlet stock could not be checked. Go back and open Cancel again.')
  const skus = Array.from(quantities, ([sku, totalCancellingQty]) => {
    const currentOutletStock = stockOf(outletCode, sku)
    return { sku, totalCancellingQty, currentOutletStock, short: currentOutletStock < totalCancellingQty }
  })
  if (skus.some(({ currentOutletStock }) => !Number.isFinite(currentOutletStock))) {
    return blocked('Outlet stock could not be checked. Go back and open Cancel again.')
  }

  const message = skus.some(({ short }) => short) ? 'There is not enough outlet stock to cancel this restock.' : ''
  return { message, items, skus }
}

export function buildRestockForceCancellationNodes (restock, rows, stockOf, actorName = '', reason = '') {
  const { items, message } = restockForceCancellationPreview(restock, rows, stockOf)
  if (message) return [{ valid: false, message }]
  const comment = text(reason)
  if (!comment) return [{ valid: false, message: 'Enter a cancellation reason.' }]

  const parentCode = text(restock.Code)
  const outletRows = items.map((entry) => outletMovementRow({
    outletCode: restock.OutletCode,
    storageName: entry.StorageName,
    sku: entry.SKU,
    qty: entry.Quantity,
    direction: OFF_THE_SHELF,
    referenceType: OUTLET_REFERENCE.RESTOCK_DELIVERY,
    referenceCode: parentCode,
    referenceItemCode: entry.Code,
    notes: comment
  }))
  const warehouseRows = items.map((entry) => stockMovementRow({
    warehouseCode: entry.WarehouseCode,
    storageName: entry.StorageName,
    sku: entry.SKU,
    qty: entry.Quantity,
    direction: INTO_WAREHOUSE,
    referenceType: STOCK_REFERENCE.RESTOCK,
    referenceCode: entry.Code || parentCode,
    notes: comment
  }))
  const stamps = stampFields('ProgressCancelled', actorName, comment)

  return [
    ...buildOutletMovementNodes(outletRows),
    ...buildStockMovementNodes(warehouseRows),
    {
      resource: 'OutletRestockItems',
      many: true,
      records: items.map((entry) => ({ Code: text(entry.Code), Progress: ITEM_CANCELLED, Status: 'Active', ...stamps })),
      permissions: { update: 'You are not allowed to change restock items.' }
    },
    {
      resource: 'OutletRestocks',
      actions: [{
        action: 'ForceCancel', column: 'Progress', columnValue: CANCELLED, code: parentCode,
        data: { fields: { ProgressCancelledComment: comment } }
      }],
      permissions: { forceCancel: 'You are not allowed to force cancel this restock.' },
      reload: ['OutletRestocks', 'OutletRestockItems'],
      successMsg: 'Restock cancelled and stock returned to the warehouse.'
    }
  ]
}

export function useRestockCancellation () {
  return {
    CANCEL_REASON,
    CANCELLABLE_ITEM_PROGRESS,
    isCancellable,
    cancellability,
    activeItemsOf,
    cancellableItems,
    deliveredItems,
    returnableItems,
    restockCancellationPreview,
    nextProgressAfterCancellation,
    buildRestockCancellationNodes,
    restockForceCancellationPreview,
    buildRestockForceCancellationNodes
  }
}
