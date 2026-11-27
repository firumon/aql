import { resourceRow } from 'src/composables/resources/useResourceConfig'
import { textOrRef } from 'src/utils/appHelpers'

const RESOURCE_NAME = 'OutletConsumptionItems'
const isActive = (row) => row && textOrRef(row.Status || 'Active') === 'Active'
const qtyOf = (row) => {
  const qty = Number(row?.Qty)
  return Number.isFinite(qty) ? qty : 0
}
const belongsTo = (row, code) => code && textOrRef(row?.OutletConsumptionCode) === code

export function consumptionItemRow (child, extra) {
  return resourceRow(RESOURCE_NAME, child, extra)
}

export function consumptionEditDraftItems (consumptionCode, existingItems = []) {
  const code = textOrRef(consumptionCode)
  return existingItems.filter((row) => belongsTo(row, code) && isActive(row))
    .map((row) => ({ SKU: textOrRef(row.SKU), Qty: qtyOf(row) }))
    .filter((row) => row.SKU)
}

export function consumptionEditItemChanges (consumptionCode, existingItems = [], draftItems = []) {
  const code = textOrRef(consumptionCode)
  const savedBySku = new Map()
  for (const row of existingItems) {
    const sku = textOrRef(row?.SKU)
    if (!sku || !belongsTo(row, code)) continue
    if (!savedBySku.has(sku) || isActive(row)) savedBySku.set(sku, row)
  }

  const draftBySku = new Map()
  for (const row of draftItems) {
    const sku = textOrRef(row?.SKU)
    if (sku) draftBySku.set(sku, qtyOf(row))
  }

  const changes = []
  for (const sku of new Set([...savedBySku.keys(), ...draftBySku.keys()])) {
    const saved = savedBySku.get(sku)
    const from = isActive(saved) ? qtyOf(saved) : 0
    const to = draftBySku.get(sku) ?? 0
    if (from !== to) changes.push({ sku, from, to, itemCode: textOrRef(saved?.Code) })
  }
  return changes
}

export function buildConsumptionItemEditNodes (consumptionCode, changes = []) {
  const records = changes.map(({ sku, to, itemCode }) => {
    if (to === 0) return { Code: itemCode, Status: 'Inactive', _action: 'deactivate' }
    if (itemCode) return { Code: itemCode, Qty: to, Status: 'Active', _action: 'update' }
    return consumptionItemRow({ OutletConsumptionCode: consumptionCode, SKU: sku, Qty: to, Status: 'Active', _action: 'create' })
  })
  return records.length ? [{ resource: RESOURCE_NAME, many: true, records }] : []
}

export function consumptionItemRestorationLines (consumptionCode, items = [], defaultStorage = '') {
  const code = textOrRef(consumptionCode)
  const byStorageAndSku = new Map()
  for (const row of items) {
    if (!belongsTo(row, code) || !isActive(row)) continue
    const sku = textOrRef(row.SKU)
    const qty = Math.abs(qtyOf(row))
    if (!sku || !qty) continue
    const storageName = textOrRef(row.StorageName) || defaultStorage
    const key = JSON.stringify([sku, storageName])
    const previous = byStorageAndSku.get(key)?.qty || 0
    byStorageAndSku.set(key, { sku, storageName, qty: previous + qty })
  }
  return [...byStorageAndSku.values()]
}

export function useConsumptionItemPayload () {
  return {
    consumptionItemRow,
    consumptionEditDraftItems,
    consumptionEditItemChanges,
    buildConsumptionItemEditNodes,
    consumptionItemRestorationLines
  }
}
