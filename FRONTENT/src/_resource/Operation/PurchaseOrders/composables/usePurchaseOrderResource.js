import { computed } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { textOrRef } from 'src/utils/appHelpers'
import { isActiveRow, isOpen } from './usePurchaseOrderProgress'
import { isActiveOrderItem } from './usePurchaseOrderTotals'

export const RESOURCE_NAME = 'PurchaseOrders'
export const ITEMS_RESOURCE = 'PurchaseOrderItems'

const EMPTY = Object.freeze([])
const EMPTY_MAP = new Map()

export function usePurchaseOrderResource () {
  const source = useRecord()
  return source.remember('usePurchaseOrderResource', () => {
    const purchaseOrders = computed(() => source.enriched(RESOURCE_NAME))
    const purchaseOrderItems = computed(() => source.enriched(ITEMS_RESOURCE))
    const activeOrders = computed(() => purchaseOrders.value.filter(isActiveRow))
    const openOrders = computed(() => activeOrders.value.filter(isOpen))
    const savedByOrder = computed(() => {
      const index = new Map()
      for (const row of purchaseOrderItems.value) {
        if (!row?.PurchaseOrderCode || !row.Code) continue
        if (!index.has(row.PurchaseOrderCode)) index.set(row.PurchaseOrderCode, new Map())
        index.get(row.PurchaseOrderCode).set(row.Code, row)
      }
      return index
    })
    const activeItemsByOrder = computed(() => new Map([...savedByOrder.value].map(([code, rows]) =>
      [code, [...rows.values()].filter(isActiveOrderItem)])))
    return {
      purchaseOrders, purchaseOrderItems, activeOrders, openOrders, activeItemsByOrder,
      getPurchaseOrder: code => source.recordBy(RESOURCE_NAME, 'Code', textOrRef(code)),
      orderItemsOf: code => activeItemsByOrder.value.get(textOrRef(code)) || EMPTY,
      savedItemsByCode: code => savedByOrder.value.get(textOrRef(code)) || EMPTY_MAP
    }
  })
}
