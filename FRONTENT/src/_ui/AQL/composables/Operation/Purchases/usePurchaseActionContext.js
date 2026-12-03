import { computed, ref } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { usePageState } from 'src/composables/resources/pageState'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { RESOURCE_NAME, usePurchaseResource } from 'src/_resource/Operation/Purchases/composables/usePurchaseResource'
import { canCancelPurchase, canConfirmPurchase } from 'src/_resource/Operation/Purchases/composables/usePurchaseProgress'
import { buildPurchaseCancelNodes, buildPurchaseConfirmNodes } from 'src/_resource/Operation/Purchases/composables/usePurchasePayload'
import { usePurchaseViewContext } from './usePurchaseViewContext'

export function usePurchaseActionContext (action) {
  const source = usePurchaseResource()
  const config = useResourceConfig(RESOURCE_NAME)
  const { user } = useAuth()
  const { ui, record, actionSummary, itemRows } = usePurchaseViewContext()
  const api = usePageState()
  const cancelling = action === 'Cancel'
  const dialogOpen = ref(false)
  const comment = ref('')
  const error = ref('')
  const busy = ref(false)
  const code = computed(() => record.value?.Code || '')
  const show = computed(() => Boolean(code.value) && config.allowed(action, RESOURCE_NAME, record.value) &&
    (cancelling ? canCancelPurchase(record.value) : canConfirmPurchase(record.value)))
  const disableConfirm = computed(() => !show.value || busy.value || (cancelling && !comment.value.trim()))

  const openDialog = () => {
    if (!show.value) return
    comment.value = ''
    error.value = ''
    dialogOpen.value = true
  }
  const closeDialog = () => { if (!busy.value) dialogOpen.value = false }

  async function confirm () {
    if (disableConfirm.value) return
    busy.value = true
    error.value = ''
    try {
      api.resetForResource(RESOURCE_NAME)
      const builder = cancelling ? buildPurchaseCancelNodes : buildPurchaseConfirmNodes
      const applied = api.applyNodes(builder(record.value, {
        actorName: user.value?.name || '', comment: comment.value, source
      }))
      if (!applied.valid) {
        error.value = applied.message
        return
      }
      const result = await api.run({ successMsg: applied.successMsg })
      if (result.success) dialogOpen.value = false
      else error.value = 'The purchase could not be updated.'
    } finally {
      busy.value = false
    }
  }

  return {
    ui, show, code, dialogOpen, comment, error, busy, disableConfirm, openDialog, closeDialog,
    confirm, actionSummary, itemRows
  }
}
