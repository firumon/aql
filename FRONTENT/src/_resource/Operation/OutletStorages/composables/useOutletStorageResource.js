import { parseISO } from 'date-fns'
import { computed } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { parseAnyDate } from 'src/utils/dateHelpers'

const RESOURCE_NAME = 'OutletStorages'

const text = (value) => (value == null ? '' : String(value).trim())
const asRow = (value) => (value && typeof value === 'object' ? value : {})
const num = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}
const isActiveRow = (value) => {
  const status = text(asRow(value).Status)
  return !status || status.toUpperCase() === 'ACTIVE'
}

function addNested (map, outer, inner, qty) {
  let bucket = map.get(outer)
  if (!bucket) {
    bucket = new Map()
    map.set(outer, bucket)
  }
  bucket.set(inner, (bucket.get(inner) || 0) + qty)
}

export function indexOutletStock (rows = []) {
  const stockByOutletAndSku = new Map()
  const stockBySkuAndOutlet = new Map()
  const totalStockByOutlet = new Map()
  const totalStockBySku = new Map()
  const rowsByOutlet = new Map()

  const liveRows = new Map()

  ;(Array.isArray(rows) ? rows : []).forEach((entry) => {
    const row = asRow(entry)
    if (!isActiveRow(row)) return

    const outlet = text(row.OutletCode)
    const sku = text(row.SKU)
    if (!outlet || !sku) return

    const key = JSON.stringify([outlet, sku])
    const previous = liveRows.get(key)
    const stamp = row.UpdatedAt
    // ISO stamps can carry a time zone and milliseconds.
    const isoTime = typeof stamp === 'string' ? parseISO(stamp.trim()).getTime() : NaN
    const updatedAt = Number.isFinite(isoTime) ? isoTime : (parseAnyDate(stamp)?.getTime() ?? -Infinity)
    const numericRevision = Number(text(row.Revision) || NaN)
    const revision = Number.isFinite(numericRevision) ? numericRevision : -Infinity

    if (previous && updatedAt < previous.updatedAt) return
    if (previous && updatedAt === previous.updatedAt && revision < previous.revision) return
    liveRows.set(key, { row, updatedAt, revision })
  })

  liveRows.forEach(({ row }) => {
    const outlet = text(row.OutletCode)
    const sku = text(row.SKU)
    const qty = num(row.Quantity)

    addNested(stockByOutletAndSku, outlet, sku, qty)
    addNested(stockBySkuAndOutlet, sku, outlet, qty)
    totalStockByOutlet.set(outlet, (totalStockByOutlet.get(outlet) || 0) + qty)
    totalStockBySku.set(sku, (totalStockBySku.get(sku) || 0) + qty)

    const bucket = rowsByOutlet.get(outlet)
    if (bucket) bucket.push(row)
    else rowsByOutlet.set(outlet, [row])
  })

  return { stockByOutletAndSku, stockBySkuAndOutlet, totalStockByOutlet, totalStockBySku, rowsByOutlet }
}

export function stockObjectFor (outletCode, index) {
  const bucket = index?.stockByOutletAndSku?.get(text(outletCode))
  if (!bucket) return {}
  const out = {}
  bucket.forEach((qty, sku) => { out[sku] = qty })
  return out
}

export function stockOf (outletCode, sku, index) {
  return index?.stockByOutletAndSku?.get(text(outletCode))?.get(text(sku)) || 0
}

const build = (recordSource) => {
  const rawStorages = computed(() => (recordSource.rows(RESOURCE_NAME) || []).map(asRow))

  const index = computed(() => indexOutletStock(rawStorages.value))

  const stockByOutletAndSku = computed(() => index.value.stockByOutletAndSku)
  const stockBySkuAndOutlet = computed(() => index.value.stockBySkuAndOutlet)
  const totalStockByOutlet = computed(() => index.value.totalStockByOutlet)
  const totalStockBySku = computed(() => index.value.totalStockBySku)
  const rowsByOutlet = computed(() => index.value.rowsByOutlet)

  return {
    RESOURCE_NAME,
    rawStorages,
    index,

    stockByOutletAndSku,
    stockBySkuAndOutlet,
    totalStockByOutlet,
    totalStockBySku,
    rowsByOutlet,

    stockOf: (outletCode, sku) => stockOf(outletCode, sku, index.value),
    stockMapOf: (outletCode) => stockByOutletAndSku.value.get(text(outletCode)) || new Map(),
    stockObjectOf: (outletCode) => stockObjectFor(outletCode, index.value),
    outletsHolding: (sku) => stockBySkuAndOutlet.value.get(text(sku)) || new Map(),
    totalStockOf: (outletCode) => totalStockByOutlet.value.get(text(outletCode)) || 0,
    totalStockOfSku: (sku) => totalStockBySku.value.get(text(sku)) || 0,

    stockRowsOf: (outletCode) => [...(rowsByOutlet.value.get(text(outletCode)) || [])]
      .filter((row) => num(row.Quantity) !== 0)
      .sort((a, b) => num(b.Quantity) - num(a.Quantity))
  }
}

export function useOutletStorageResource () {
  const recordSource = useRecord()
  return recordSource.remember('useOutletStorageResource', () => build(recordSource))
}
