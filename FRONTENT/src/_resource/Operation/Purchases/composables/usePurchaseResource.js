import { computed } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import { useWarehouseResource } from 'src/_resource/Master/Warehouses/composables/useWarehouseResource'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { useTaxResource } from 'src/_resource/Master/Taxes/composables/useTaxResource'
import { DEFAULT_STORAGE, STOCK_REFERENCE } from 'src/_resource/Operation/StockMovements/composables/useStockMovementPayload'
import { useWarehouseStorageResource } from 'src/_resource/Operation/WarehouseStorages/composables/useWarehouseStorageResource'
import {
  RESOURCE_NAME, ITEMS_RESOURCE, PAYMENTS_RESOURCE, deriveStockStatus
} from './usePurchaseProgress'
import { purchaseTotalOf } from './usePurchaseTotals'
import { paidAmountOf, paymentStatusOf, balanceDueOf } from './usePurchasePayment'

export { RESOURCE_NAME, ITEMS_RESOURCE, PAYMENTS_RESOURCE }

const STOCK_MOVEMENTS = 'StockMovements'
const isActive = (row) => String(row?.Status || 'Active').trim().toLowerCase() !== 'inactive'

export function usePurchaseResource () {
  const records = useRecord()
  return records.remember('usePurchaseResource', () => {
    const { getSupplier, activeChoices: supplierOptions } = useSupplierResource()
    const { getWarehouse, warehouseOptions } = useWarehouseResource()
    const { rowsByWarehouse } = useWarehouseStorageResource()
    const { getSku, skuOptions, skuLabelOf } = useSkuResource()
    const { getCurrency, activeCurrencies } = useCurrencyResource()
    const { getTax, activeTaxGroups } = useTaxResource()

    const currencyOptions = computed(() =>
      activeCurrencies.value.map((c) => ({
        value: c.code,
        label: c.symbol ? `${c.code} (${c.symbol})` : c.code
      }))
    )

    const taxOptions = computed(() =>
      activeTaxGroups.value.map((t) => ({
        value: t.code,
        label: t.name ? `${t.name} (${t.simpleTotalRate}%)` : t.code
      }))
    )

    const activePurchases = computed(() =>
      records.enriched(RESOURCE_NAME).filter(isActive)
    )

    const purchasesByCode = computed(() => {
      const map = new Map()
      for (const row of records.enriched(RESOURCE_NAME)) {
        if (row?.Code) map.set(row.Code, row)
      }
      return map
    })

    const itemsByPurchase = computed(() => {
      const map = new Map()
      for (const row of records.enriched(ITEMS_RESOURCE)) {
        if (!isActive(row) || !row?.PurchaseCode) continue
        if (!map.has(row.PurchaseCode)) map.set(row.PurchaseCode, [])
        map.get(row.PurchaseCode).push(row)
      }
      return map
    })

    const paymentsByPurchase = computed(() => {
      const map = new Map()
      for (const row of records.enriched(PAYMENTS_RESOURCE)) {
        if (!isActive(row) || !row?.PurchaseCode) continue
        if (!map.has(row.PurchaseCode)) map.set(row.PurchaseCode, [])
        map.get(row.PurchaseCode).push(row)
      }
      return map
    })

    const allPaymentsByPurchase = computed(() => {
      const map = new Map()
      for (const row of records.enriched(PAYMENTS_RESOURCE)) {
        if (!row?.PurchaseCode) continue
        if (!map.has(row.PurchaseCode)) map.set(row.PurchaseCode, [])
        map.get(row.PurchaseCode).push(row)
      }
      return map
    })

    const stockMovementsByPurchase = computed(() => {
      const map = new Map()
      for (const row of records.enriched(STOCK_MOVEMENTS)) {
        if (!isActive(row) || !row?.ReferenceCode) continue
        if (row.ReferenceType !== STOCK_REFERENCE.PURCHASE && row.ReferenceType !== STOCK_REFERENCE.PURCHASE_CANCEL) continue
        if (!map.has(row.ReferenceCode)) map.set(row.ReferenceCode, [])
        map.get(row.ReferenceCode).push(row)
      }
      return map
    })

    const getPurchase = (code) => purchasesByCode.value.get(code) || null
    const itemsOf = (code) => itemsByPurchase.value.get(code) || []
    const paymentsOf = (code, { includeInactive = false } = {}) =>
      (includeInactive ? allPaymentsByPurchase.value : paymentsByPurchase.value).get(code) || []
    const stockMovementsOf = (code) => stockMovementsByPurchase.value.get(code) || []

    const storageOptionsOf = (warehouseCode) => {
      const rows = rowsByWarehouse.value.get(String(warehouseCode || '').trim()) || []
      const names = new Set()
      for (const row of rows) {
        const name = String(row.StorageName ?? '').trim()
        if (name && name !== DEFAULT_STORAGE) names.add(name)
      }
      const sortedNames = [...names].sort((a, b) => a.localeCompare(b))
      return [DEFAULT_STORAGE, ...sortedNames].map((name) => ({ label: name, value: name }))
    }

    const displaySupplierName = (purchase) => {
      const supplierCode = String(purchase?.SupplierCode || '').trim()
      if (supplierCode) return getSupplier(supplierCode)?.Name || supplierCode
      return String(purchase?.SupplierName || '').trim() || 'Cash Supplier'
    }

    const warehouseName = (code) => getWarehouse(code)?.name || getWarehouse(code)?.Name || code || ''
    const skuUom = (code) => getSku(code)?.uom || ''
    const skuName = (code) => skuLabelOf(code).primary || code || ''
    const taxLabel = (code) => getTax(code)?.name || code || ''
    const currencySymbol = (code) => getCurrency(code)?.symbol || code || ''

    return {
      activePurchases,
      purchasesByCode,
      itemsByPurchase,
      paymentsByPurchase,
      stockMovementsByPurchase,
      getPurchase,
      itemsOf,
      paymentsOf,
      stockMovementsOf,
      totalAmountOf: purchaseTotalOf,
      paidAmountOf: (code) => paidAmountOf(paymentsOf(code)),
      stockStatusOf: (code) => deriveStockStatus(itemsOf(code)),
      paymentStatusOf: (purchase) => paymentStatusOf(purchase, paymentsOf(purchase?.Code)),
      balanceDueOf: (purchase) => balanceDueOf(purchase, paymentsOf(purchase?.Code)),
      displaySupplierName,
      supplierOptions,
      warehouseOptions,
      storageOptionsOf,
      skuOptions,
      currencyOptions,
      taxOptions,
      getSupplier,
      getWarehouse,
      getSku,
      getCurrency,
      getTax,
      warehouseName,
      skuName,
      skuUom,
      skuLabel: (code) => skuLabelOf(code),
      taxLabel,
      currencySymbol,
      isLoading: (resource = RESOURCE_NAME) => records.isLoading(resource)
    }
  })
}
