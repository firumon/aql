<template>
  <ResourceActionItem v-bind="$attrs" :show="canCancel" :handler="openCancel" />
  <AqlDialog v-model="cancelOpen" persistent title="Cancel Quotation" icon="cancel" variant="negative"
    confirm-label="Cancel Quotation" confirm-color="negative" cancel-label="Go Back" :show-close="false"
    :subtitle="record?.Code" :disable-confirm="cancelBusy || !cancelReason.trim()" :loading="cancelBusy"
    @confirm="confirmCancel" @cancel="cancelOpen = false">
    <div :class="'q-gutter-y-' + ui.gutterFallback">
      <q-banner v-if="cancelError" rounded class="bg-red-1 text-negative" role="alert">{{ cancelError }}</q-banner>
      <q-input v-model="cancelReason" outlined type="textarea" label="Cancellation Reason" rows="2" required :disable="cancelBusy" />
    </div>
  </AqlDialog>
</template>

<script setup>
import ResourceActionItem from 'components/actions/ResourceActionItem.vue'
import AqlDialog from 'components/shared/AqlDialog.vue'
import { useQuotationView } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/View/useQuotationView'

defineOptions({ name: 'SupplierQuotationsResourceActionCancel', inheritAttrs: false })
const { ui, record, canCancel, cancelOpen, cancelBusy, cancelReason, cancelError, openCancel, confirmCancel } = useQuotationView()
</script>
