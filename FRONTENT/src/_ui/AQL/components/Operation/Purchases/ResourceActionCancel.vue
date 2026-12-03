<template>
  <ResourceActionItem v-bind="$attrs" :show="show" :handler="openDialog" />
  <AqlDialog v-model="dialogOpen" persistent title="Cancel Purchase" icon="cancel" variant="negative" :subtitle="code"
    confirm-label="Cancel Purchase" confirm-color="negative" cancel-label="Go Back" :show-close="false"
    :disable-confirm="disableConfirm" :loading="busy" @confirm="confirm" @cancel="closeDialog">
    <div :class="`q-gutter-y-${gutter || ui.gutterFallback}`">
      <PurchaseActionSummary :summary="actionSummary" :items="itemRows" :gutter="gutter" />
      <q-banner v-if="error" rounded class="bg-red-1 text-negative" role="alert">{{ error }}</q-banner>
      <q-input v-model="comment" outlined type="textarea" rows="2" label="Cancellation Reason" required :disable="busy" />
    </div>
  </AqlDialog>
</template>

<script setup>
import AqlDialog from 'components/shared/AqlDialog.vue'
import ResourceActionItem from 'components/actions/ResourceActionItem.vue'
import PurchaseActionSummary from './PurchaseActionSummary.vue'
import { usePurchaseActionContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseActionContext'

defineOptions({ inheritAttrs: false })
defineProps({ gutter: String })
const { ui, show, code, dialogOpen, comment, error, busy, disableConfirm, openDialog, closeDialog,
  confirm, actionSummary, itemRows } = usePurchaseActionContext('Cancel')
</script>
