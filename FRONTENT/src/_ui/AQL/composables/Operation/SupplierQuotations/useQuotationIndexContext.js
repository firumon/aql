import { computed, onMounted } from 'vue'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { usePageRecord } from 'src/composables/resources/usePageRecord'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'
import { useSupplierQuotationPulse } from 'src/_resource/Operation/SupplierQuotations/Data/useSupplierQuotationPulse'
import {
  RECEIVED, VERIFIED, SELECTED, REJECTED, progressColor, progressIcon, progressLabel
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationProgress'

export function useQuotationIndexContext () {
  const ui = useAQLConfig()
  const pulse = useSupplierQuotationPulse()
  const { allowed } = useResourceConfig('RFQs')
  const canReadRFQs = computed(() => allowed('read'))
  return {
    ui,
    overview: computed(() => [
      { label: 'Pending Received', number: pulse.value.received, color: 'warning' },
      ...(canReadRFQs.value ? [
        { label: 'Pending Supplier Replies', number: pulse.value.pendingSupplierReplies, color: 'warning' },
        { label: 'Unquoted Items Yet', number: pulse.value.unquotedItems, color: 'negative' },
        { label: 'Short-Quantity Items', number: pulse.value.shortQuantityItems, color: 'orange' }
      ] : [])
    ]),
    expiry: computed(() => [
      { label: 'Nearly Expiring', number: pulse.value.nearlyExpiring, color: 'warning' },
      { label: 'Expired Without Decision', number: pulse.value.expiredWithoutDecision, color: 'negative' },
      { label: 'Expired Without Purchase Order', number: pulse.value.expiredWithoutPO, color: 'orange' }
    ]),
    pipeline: computed(() => [
      { label: 'Pending', count: pulse.value.workflowCounts[RECEIVED], color: progressColor(RECEIVED), icon: progressIcon(RECEIVED) },
      ...[VERIFIED, SELECTED, REJECTED].map(state => ({
        label: progressLabel(state), count: pulse.value.workflowCounts[state],
        color: progressColor(state), icon: progressIcon(state)
      }))
    ]),
    rfqProgress: computed(() => canReadRFQs.value ? pulse.value.rfqProgress : []),
    rfqProgressSeries: [
      { key: 'responded', label: 'Responded', color: 'positive' },
      { key: 'pending', label: 'Pending Reply', color: 'warning' }
    ]
  }
}

export function useQuotationIndexHydration () {
  const resources = ['SupplierQuotationItems', 'Suppliers', 'Currencies', 'RFQs', 'RFQSuppliers', 'RFQItems', 'SKUs', 'Products']
  const { allowed } = useResourceConfig('RFQs')
  const pages = resources.map(name => [name, usePageRecord(name)])
  onMounted(() => Promise.all(pages
    .filter(([name]) => allowed('read', name) && (!name.startsWith('RFQ') || allowed('read')))
    .map(([, page]) => page.reload())))
}
