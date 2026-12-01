import { computed } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { usePurchaseOrderResource } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderResource'
import {
  canReceive, parseCodes, progressColor as orderProgressColor, progressLabel as orderProgressLabel
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderProgress'
import { useProcurementResource } from 'src/_resource/Operation/Procurements/composables/useProcurementResource'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import { useWarehouseResource } from 'src/_resource/Master/Warehouses/composables/useWarehouseResource'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { balanceForOrderItem, buildInspectionLedger } from './usePOReceivingInspection'
import { canSettle, isActiveRow, isNonCancelledReceiving, isUnsettledItem } from './usePOReceivingProgress'

export const RESOURCE_NAME = 'POReceivings'
export const ITEMS_RESOURCE = 'POReceivingItems'

export function usePOReceivingResource () {
  const records = useRecord()
  return records.remember('usePOReceivingResource', () => {
    const orders = usePurchaseOrderResource()
    const { getProcurement } = useProcurementResource()
    const { getSupplier } = useSupplierResource()
    const { getWarehouse } = useWarehouseResource()
    const { skuLabelOf } = useSkuResource()
    const orderConfig = useResourceConfig('PurchaseOrders')
    const activeReceivings = computed(() => records.enriched(RESOURCE_NAME).filter(isActiveRow))
    const nonCancelled = computed(() => activeReceivings.value.filter(isNonCancelledReceiving))
    const itemsByReceiving = computed(() => {
      const buckets = new Map()
      for (const row of records.enriched(ITEMS_RESOURCE)) {
        if (!isActiveRow(row) || !row.POReceivingCode) continue
        if (!buckets.has(row.POReceivingCode)) buckets.set(row.POReceivingCode, [])
        buckets.get(row.POReceivingCode).push(row)
      }
      return buckets
    })
    const itemsOf = code => itemsByReceiving.value.get(code) || []
    const ledger = computed(() => buildInspectionLedger(nonCancelled.value, itemsOf))
    const receivingsByProcurement = computed(() => {
      const index = new Map()
      for (const row of nonCancelled.value) {
        for (const code of parseCodes(row.ProcurementCodes)) {
          if (!index.has(code)) index.set(code, new Set())
          index.get(code).add(row.Code)
        }
      }
      return index
    })
    const receivableOrders = computed(() => orderConfig.allowed('read') ? orders.activeOrders.value.filter(canReceive) : [])
    const supplierName = code => getSupplier(code)?.Name || code || ''
    const warehouseName = code => getWarehouse(code)?.name || code || ''
    const orderOptions = computed(() => receivableOrders.value.map(row => ({
      value: row.Code, label: [row.Code, supplierName(row.SupplierCode)].filter(Boolean).join(' · '),
      progressLabel: orderProgressLabel(row.Progress), progressColor: orderProgressColor(row.Progress)
    })))
    const settlementReceivings = computed(() =>
      activeReceivings.value.filter(row => canSettle(row) && itemsOf(row.Code).some(isUnsettledItem)))
    return {
      activeReceivings, receivableOrders, orderOptions, settlementReceivings,
      getReceiving: code => records.recordBy(RESOURCE_NAME, 'Code', code),
      receivingsOfOrder: code => records.recordsBy(RESOURCE_NAME, 'PurchaseOrderCode', code),
      itemsOf, orderItemsOf: orders.orderItemsOf,
      getPurchaseOrder: code => orderConfig.allowed('read') ? orders.getPurchaseOrder(code) : null,
      balanceOf: (item, exceptCode) => balanceForOrderItem(item, ledger.value, exceptCode),
      hasOtherReceiving: (procurementCode, code) => {
        const codes = receivingsByProcurement.value.get(procurementCode)
        return Boolean(codes && codes.size > Number(codes.has(code)))
      },
      getProcurement, supplierName, warehouseName,
      skuName: code => skuLabelOf(code).primary || code || '', skuLabel: code => skuLabelOf(code),
      isLoading: resource => records.isLoading(resource),
      get canReadOrders () { return orderConfig.allowed('read') }
    }
  })
}
