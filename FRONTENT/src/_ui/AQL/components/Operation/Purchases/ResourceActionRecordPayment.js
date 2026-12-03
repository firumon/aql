import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import {
  PAYMENTS_RESOURCE, RESOURCE_NAME, canForceCancelPurchase, canRecordPayment
} from 'src/_resource/Operation/Purchases/composables/usePurchaseProgress'
import { usePurchaseResource } from 'src/_resource/Operation/Purchases/composables/usePurchaseResource'

export default {
  show: (record) => {
    const { allowed } = useResourceConfig(RESOURCE_NAME)
    if (!canForceCancelPurchase(record) || !allowed('RecordPayment', RESOURCE_NAME, record)) return false

    const source = usePurchaseResource()
    return (allowed('create', PAYMENTS_RESOURCE) && canRecordPayment(record, source.paymentStatusOf(record))) ||
      (allowed('Void', PAYMENTS_RESOURCE) && source.paymentsOf(record.Code).some(row => String(row.Status || 'Active').trim() === 'Active'))
  }
}
