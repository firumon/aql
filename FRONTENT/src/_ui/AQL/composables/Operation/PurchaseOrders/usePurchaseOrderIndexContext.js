import { computed, onMounted } from 'vue'
import { usePageRecord } from 'src/composables/resources/usePageRecord'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'
import { usePurchaseOrderPulse } from 'src/_resource/Operation/PurchaseOrders/Data/usePurchaseOrderPulse'
import {
  OPEN_STATES, progressColor, progressIcon, progressLabel
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderProgress'

const RELATED_RESOURCES = ['PurchaseOrderItems', 'SupplierQuotations', 'SupplierQuotationItems', 'Currencies']

export function usePurchaseOrderIndexContext () {
  const ui = useAQLConfig()
  const pulse = usePurchaseOrderPulse()
  const quotations = useResourceConfig('SupplierQuotations')

  return {
    ui,
    coverage: computed(() => {
      const { readyToOrder, unorderedItems, qtyDiscrepancy } = pulse.value.quotationCoverage
      if (!quotations.allowed('read')) return []
      return [
        { label: 'Ready to Order', number: readyToOrder, color: 'positive' },
        { label: 'Unordered Items', number: unorderedItems, color: 'negative' },
        { label: 'Qty Discrepancy', number: qtyDiscrepancy, color: 'orange' }
      ]
    }),
    delivery: computed(() => {
      const { dueIn7Days, displayOpenOrderValue } = pulse.value.deliveryWatch
      return [
        { label: 'Due in 7 Days', number: dueIn7Days, color: 'warning' },
        { label: 'Open Order Value', number: displayOpenOrderValue, color: 'primary' }
      ]
    }),
    pipeline: computed(() => {
      const counts = pulse.value.orderPipeline
      if (!OPEN_STATES.some(state => counts[state])) return []
      return OPEN_STATES.map(state => ({
        label: progressLabel(state), count: counts[state], color: progressColor(state), icon: progressIcon(state)
      }))
    })
  }
}

export function usePurchaseOrderIndexHydration () {
  const resources = RELATED_RESOURCES.map(name => [name, usePageRecord(name)])
  const { allowed } = useResourceConfig('PurchaseOrders')
  onMounted(() => Promise.allSettled(resources.filter(([name]) => allowed('read', name)).map(([, page]) => page.reload())))
}
