import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useAuth } from 'src/composables/core/useAuth'
import { actionFailureMessage } from 'src/composables/resources/additionalActionsPipeline'
import { usePageState } from 'src/composables/resources/pageState/usePageState'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import { usePurchaseOrderSources } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderForm'
import {
  buildPurchaseOrderActionNodes, cancelBlocker
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderPayload'
import { canAcknowledge, canApprove, canCancel, canSend } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderProgress'
import { RESOURCE_NAME, usePurchaseOrderResource } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderResource'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

const ACTIONS = {
  Approve: {
    can: canApprove, unavailable: 'This purchase order can no longer be approved.',
    failure: 'Could not approve this purchase order.', success: 'Purchase order approved.'
  },
  Send: {
    can: canSend, unavailable: 'This purchase order can no longer be sent.',
    failure: 'Could not mark this purchase order as sent.', success: 'Purchase order marked as sent.'
  },
  Acknowledge: {
    can: canAcknowledge, unavailable: 'This purchase order can no longer be acknowledged.',
    failure: 'Could not mark this purchase order as acknowledged.', success: 'Purchase order marked as acknowledged.'
  },
  Cancel: {
    can: canCancel, unavailable: 'This purchase order cannot be cancelled at its current step.',
    failure: 'Could not cancel this purchase order.', success: 'Purchase order cancelled.'
  }
}

export function usePurchaseOrderActionContext (action) {
  const ui = useAQLConfig()
  const { user } = useAuth()
  const { allowed } = useResourceConfig(RESOURCE_NAME)
  const { getPurchaseOrder, orderItemsOf } = usePurchaseOrderResource()
  const { getSku } = useSkuResource()
  const { getSupplier } = useSupplierResource()
  const { notify } = useQuasar()
  const pageState = usePageState({}, { persist: false })
  const cancelling = action === 'Cancel'
  const source = cancelling ? usePurchaseOrderSources() : undefined
  const { can, unavailable, failure, success } = ACTIONS[action]
  const dialogOpen = ref(false)
  const orderCode = ref('')
  const comment = ref('')
  const internalNote = ref('')
  const error = ref('')
  const submitting = ref(false)
  const order = computed(() => getPurchaseOrder(orderCode.value))
  const summary = computed(() => {
    const supplierCode = order.value?.SupplierCode
    return [
      { label: 'Supplier', value: getSupplier(supplierCode)?.Name || supplierCode },
      { label: 'Currency', value: order.value?.Currency }
    ]
  })
  const items = computed(() => orderItemsOf(orderCode.value).map(item => ({
    code: item.Code,
    name: getSku(item.SKU)?.productName || item.SKU,
    qty: [item.Quantity, item.UOM].filter(value => value != null && value !== '').join(' ')
  })))
  const actorName = computed(() => user.value?.name || user.value?.email || '')
  const show = record => can(record) && allowed(action, RESOURCE_NAME, record)

  const cancellationSource = () => ({
    ...source,
    getRFQ: code => allowed('read', 'RFQs') ? source.getRFQ(code) : null,
    getProcurement: code => allowed('read', 'Procurements') ? source.getProcurement(code) : null
  })

  const preview = computed(() => {
    if (!cancelling || !dialogOpen.value || !source.canReadReceivings) return []
    return buildPurchaseOrderActionNodes({
      order: order.value, action, comment: 'Cancellation preview', source: cancellationSource()
    })
  })
  const blocker = computed(() => {
    if (cancelling && !source.canReadReceivings) return 'You need access to the receiving records to cancel this order.'
    if (!show(order.value)) return unavailable
    if (!cancelling) return ''
    return cancelBlocker(order.value, source.receivingsOf(orderCode.value)) ||
      preview.value.find(node => node.valid === false)?.message || ''
  })
  const disableConfirm = computed(() => submitting.value || Boolean(blocker.value) || (cancelling && !comment.value.trim()))

  const openDialog = ({ record }) => {
    if (dialogOpen.value || submitting.value || !record?.Code || !show(record)) return
    pageState.reset()
    orderCode.value = record.Code
    comment.value = ''
    internalNote.value = ''
    error.value = ''
    dialogOpen.value = true
  }

  const closeDialog = () => {
    if (submitting.value) return
    dialogOpen.value = false
    pageState.reset()
  }

  const confirm = async () => {
    if (disableConfirm.value || !dialogOpen.value) return
    error.value = ''
    pageState.reset()
    const nodes = buildPurchaseOrderActionNodes({
      order: order.value, action, actorName: actorName.value, internalNote: internalNote.value,
      ...(cancelling ? { comment: comment.value, source: cancellationSource() } : {})
    })
    const applied = pageState.applyNodes(nodes)
    if (!applied.valid) {
      error.value = applied.message || failure
      return
    }

    submitting.value = true
    try {
      const result = await pageState.run({ notify: false })
      if (!result?.success) {
        error.value = actionFailureMessage(result?.response) || result?.errors?.[0]?.message || failure
        return
      }
      dialogOpen.value = false
      pageState.reset()
      notify({ type: 'positive', message: success, position: 'top' })
    } catch (err) {
      error.value = err?.message || failure
    } finally {
      submitting.value = false
    }
  }

  return {
    ui, show, orderCode, dialogOpen, summary, items, comment, internalNote, blocker, error, busy: submitting, disableConfirm,
    openDialog, closeDialog, confirm
  }
}
