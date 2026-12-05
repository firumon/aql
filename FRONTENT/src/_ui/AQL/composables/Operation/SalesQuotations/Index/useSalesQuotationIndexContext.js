import { computed } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { quotationQueues, SALES_QUOTATIONS } from 'src/_resource/Operation/SalesQuotations/composables/quotationTracking'

export function useSalesQuotationIndexContext () {
  const records = useRecord()
  const items = computed(() => {
    const queues = quotationQueues(records.enriched(SALES_QUOTATIONS))
    return [
      { label: 'Draft Quotations', number: queues.drafts.length },
      { label: 'Pending Approval', number: queues.approval.length },
      { label: 'Awaiting Customer', number: queues.awaitingCustomer.length }
    ]
  })
  return { items }
}
