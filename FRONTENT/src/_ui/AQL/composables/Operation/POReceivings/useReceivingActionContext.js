import { computed, ref } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { usePageState } from 'src/composables/resources/pageState'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { RESOURCE_NAME, usePOReceivingResource } from 'src/_resource/Operation/POReceivings/composables/usePOReceivingResource'
import { canCancel, canConfirm } from 'src/_resource/Operation/POReceivings/composables/usePOReceivingProgress'
import {
  buildPOReceivingCancelNodes, buildPOReceivingConfirmNodes, cancelBlocker
} from 'src/_resource/Operation/POReceivings/composables/usePOReceivingPayload'
import { useReceivingView } from './View/useReceivingView'

export function useReceivingActionContext (action) {
  const source = usePOReceivingResource()
  const config = useResourceConfig(RESOURCE_NAME)
  const { user } = useAuth()
  const { ui, record, actionSummary, itemRows } = useReceivingView()
  const api = usePageState()
  const cancelling = action === 'Cancel'
  const dialogOpen = ref(false)
  const comment = ref('')
  const error = ref('')
  const busy = ref(false)
  const code = computed(() => record.value?.Code || '')
  const show = computed(() => Boolean(code.value) && config.allowed(action, RESOURCE_NAME, record.value) &&
    (cancelling ? canCancel(record.value) : canConfirm(record.value)))
  const blocker = computed(() => cancelling && code.value ? cancelBlocker(record.value, source) : '')
  const disableConfirm = computed(() => !show.value || busy.value || Boolean(blocker.value) ||
    (cancelling && !comment.value.trim()))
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
      const builder = cancelling ? buildPOReceivingCancelNodes : buildPOReceivingConfirmNodes
      const applied = api.applyNodes(builder({
        receiving: record.value, comment: comment.value, actorName: user.value?.name || '', source
      }))
      if (!applied.valid) {
        error.value = applied.message
        return
      }
      const result = await api.run({ successMsg: applied.successMsg })
      if (result.success) dialogOpen.value = false
      else error.value = 'The receiving could not be updated.'
    } finally {
      busy.value = false
    }
  }

  return { ui, show, code, dialogOpen, comment, error, busy, blocker, disableConfirm, openDialog, closeDialog,
    confirm, actionSummary, itemRows }
}
