<template>
  <ResourceActionItem v-bind="$attrs" :show="show" :handler="openDialog" />
  <AqlDialog v-model="dialogOpen" persistent title="Cancel Receiving" icon="cancel" variant="negative" :subtitle="code"
    confirm-label="Cancel Receiving" confirm-color="negative" cancel-label="Go Back" :show-close="false"
    :disable-confirm="disableConfirm" :loading="busy" @confirm="confirm" @cancel="closeDialog">
    <div :class="`q-gutter-y-${ui.gutterFallback}`">
      <ReceivingActionSummary :summary="actionSummary" :items="itemRows" />
      <q-banner v-if="blocker" rounded class="bg-orange-2" role="alert">{{ blocker }}</q-banner>
      <q-banner v-if="error" rounded class="bg-red-1 text-negative" role="alert">{{ error }}</q-banner>
      <q-input v-model="comment" outlined type="textarea" rows="2" label="Cancellation Reason" required :disable="busy || !!blocker" />
    </div>
  </AqlDialog>
</template>

<script setup>
import AqlDialog from 'components/shared/AqlDialog.vue'
import ResourceActionItem from 'components/actions/ResourceActionItem.vue'
import ReceivingActionSummary from './ReceivingActionSummary.vue'
import { useReceivingActionContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingActionContext'

defineOptions({ inheritAttrs: false })
const { ui, show, code, dialogOpen, comment, error, busy, blocker, disableConfirm, openDialog, closeDialog,
  confirm, actionSummary, itemRows } = useReceivingActionContext('Cancel')
</script>
