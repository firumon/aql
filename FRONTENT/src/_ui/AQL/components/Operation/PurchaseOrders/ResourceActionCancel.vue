<template>
  <ResourceActionItem v-bind="$attrs" :show="show" :handler="openDialog" />
  <AqlDialog v-model="dialogOpen" persistent title="Cancel Purchase Order" icon="cancel" variant="negative"
    confirm-label="Cancel Order" confirm-color="negative" cancel-label="Go Back" :show-close="false" :subtitle="orderCode"
    :disable-confirm="disableConfirm" :loading="busy" @confirm="confirm" @cancel="closeDialog">
    <q-banner v-if="blocker" rounded class="bg-orange-2" role="alert">{{ blocker }}</q-banner>
    <div v-else :class="`q-gutter-y-${ui.gutterFallback}`">
      <q-banner v-if="error" rounded class="bg-red-1 text-negative" role="alert">{{ error }}</q-banner>
      <q-input v-model="comment" outlined type="textarea" label="Cancellation Reason" rows="2" required :disable="busy" />
      <q-input v-model="internalNote" outlined type="textarea" label="Internal Note" rows="2" :disable="busy" />
    </div>
  </AqlDialog>
</template>

<script setup>
import ResourceActionItem from 'components/actions/ResourceActionItem.vue'
import AqlDialog from 'components/shared/AqlDialog.vue'
import { usePurchaseOrderActionContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderActionContext'

defineOptions({ name: 'PurchaseOrdersResourceActionCancel', inheritAttrs: false })

const {
  ui, show, orderCode, dialogOpen, comment, internalNote, blocker, error, busy, disableConfirm,
  openDialog, closeDialog, confirm
} = usePurchaseOrderActionContext('Cancel')
</script>
