import { computed, ref } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { usePageState } from 'src/composables/resources/pageState'
import { useRecord } from 'src/composables/resources/useRecord'
import { failureMessage } from 'src/composables/resources/resourceRequests'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { useOutletStorageResource } from 'src/_resource/Operation/OutletStorages/composables/useOutletStorageResource'
import {
  buildRestockForceCancellationNodes, restockForceCancellationPreview
} from 'src/_resource/Operation/OutletRestocks/composables/useRestockCancellation'
import { useRestockViewContext } from './useRestockViewContext'

const RESTOCKS = 'OutletRestocks'
const ITEMS = 'OutletRestockItems'
const OUTLET_STOCK = 'OutletStorages'
const reviewResources = [RESTOCKS, ITEMS, OUTLET_STOCK]

export function useRestockForceCancel () {
  const { resourceRecord, resourceConfig, ui } = useRestockViewContext()
  const { user } = useAuth()
  const source = useRecord()
  const { stockOf } = useOutletStorageResource()
  const { skuLabelText } = useSkuResource()
  const pageState = usePageState({}, { persist: false })

  const dialogOpen = ref(false)
  const comment = ref('')
  const error = ref('')
  const saving = ref(false)

  const restock = computed(() => resourceRecord?.record?.value)
  const code = computed(() => restock.value?.Code || '')
  const items = computed(() => source.recordsBy(ITEMS, 'OutletRestockCode', code.value))
  const allowed = (action, resource, record) => resourceConfig?.allowed(action, resource, record) === true
  const canForceCancel = computed(() => allowed('forceCancel', RESTOCKS, restock.value))
  const show = computed(() => Boolean(code.value) && canForceCancel.value &&
    resourceConfig.additionalActions.value.some((action) => action.action === 'ForceCancel'))

  const permissionBlocker = computed(() => {
    if (!canForceCancel.value) return 'You are not allowed to force cancel this restock.'
    if (!allowed('update', ITEMS)) return 'You are not allowed to change restock items.'
    if (!allowed('create', 'OutletMovements')) return 'You are not allowed to move outlet stock.'
    if (!allowed('create', 'StockMovements')) return 'You are not allowed to move warehouse stock.'
    return ''
  })
  const loading = computed(() => reviewResources.some(source.isLoading))
  const stockLookup = computed(() => loading.value ? undefined : stockOf)
  const preview = computed(() => restockForceCancellationPreview(restock.value, items.value, stockLookup.value))
  const blocker = computed(() => permissionBlocker.value || (loading.value ? '' : preview.value.message))
  const disableConfirm = computed(() => saving.value || loading.value || Boolean(blocker.value) || !String(comment.value ?? '').trim())
  const reasonFieldConfig = computed(() => ({
    label: 'Cancellation Reason (Mandatory)',
    required: true,
    disable: saving.value || loading.value || Boolean(blocker.value)
  }))

  function openDialog () {
    if (!show.value || dialogOpen.value) return
    comment.value = ''
    error.value = ''
    dialogOpen.value = true
  }

  async function confirm () {
    if (disableConfirm.value) return
    saving.value = true
    error.value = ''
    try {
      pageState.reset()
      const applied = pageState.applyNodes(buildRestockForceCancellationNodes(
        restock.value, items.value, stockLookup.value, user.value?.name, comment.value
      ))
      if (!applied.valid) {
        error.value = applied.message
        return
      }
      const result = await pageState.run({ successMsg: applied.successMsg })
      if (result.success) dialogOpen.value = false
      else {
        error.value = failureMessage(result.response, 'The restock could not be cancelled.')
      }
    } catch {
      error.value = 'The restock could not be cancelled.'
    } finally {
      saving.value = false
    }
  }

  const closeDialog = () => {
    if (saving.value) return
    dialogOpen.value = false
  }

  return {
    ui, code, show, dialogOpen, comment, error, saving, loading, preview, blocker, disableConfirm, reasonFieldConfig,
    skuLabelText, openDialog, closeDialog, confirm
  }
}
