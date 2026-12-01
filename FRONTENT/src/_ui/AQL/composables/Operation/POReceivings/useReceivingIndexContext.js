import { computed } from 'vue'
import usePOReceivingPulse from 'src/_resource/Operation/POReceivings/Data/usePOReceivingPulse'
import { usePOReceivingResource } from 'src/_resource/Operation/POReceivings/composables/usePOReceivingResource'
import { PROGRESS_META } from 'src/_resource/Operation/POReceivings/composables/usePOReceivingProgress'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

export function useReceivingIndexContext () {
  const pulse = usePOReceivingPulse()
  const source = usePOReceivingResource()
  const delivery = computed(() => {
    if (!source.canReadOrders) return []
    const { pendingPOItems, pendingNotStarted, pendingPartial, overdueOrders } = pulse.value
    return [
      { label: 'Pending PO Items', number: pendingPOItems.length, unit: `${pendingNotStarted} not started · ${pendingPartial} partial` },
      { label: 'Overdue POs', number: overdueOrders.size, color: 'negative' }
    ]
  })
  const settlement = computed(() => {
    const { drafts, awaitingGRN, awaitingStock, pendingReturns, grnQuantity, stockQuantity, returnCount, disposeCount } = pulse.value
    return [
      { label: 'Draft Inspections', number: drafts.length, color: 'grey-7' },
      { label: 'Awaiting GRN', number: awaitingGRN.length, unit: `${grnQuantity} qty`, color: 'blue' },
      { label: 'Awaiting Stock', number: awaitingStock.length, unit: `${stockQuantity} qty`, color: 'orange-9' },
      { label: 'Pending Return / Dispose', number: pendingReturns.length, unit: `${returnCount} return · ${disposeCount} dispose` }
    ]
  })
  const pipeline = computed(() => Object.entries(pulse.value.pipeline).map(([state, count]) => ({
    ...PROGRESS_META[state], count
  })))
  return { ui: useAQLConfig(), delivery, settlement, pipeline }
}
