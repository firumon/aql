<template>
  <ResourceActionItem v-bind="$attrs" :show="show" :handler="openDialog" />
  <AqlDialog v-model="dialogOpen" persistent title="Deselect Quotation" icon="remove_done" variant="warning"
    confirm-label="Deselect" confirm-color="warning" cancel-label="Go Back" :show-close="false" :subtitle="quotationCode"
    :disable-confirm="disableConfirm" :loading="busy" @confirm="confirm" @cancel="closeDialog">
    <q-banner v-if="blocker" rounded class="bg-orange-2" role="alert">{{ blocker }}</q-banner>
    <q-banner v-else-if="error" rounded class="bg-red-1 text-negative" role="alert">{{ error }}</q-banner>
    <QuotationActionSummary :summary="summary" :items="items" />
  </AqlDialog>
</template>

<script setup>
import ResourceActionItem from 'components/actions/ResourceActionItem.vue'
import AqlDialog from 'components/shared/AqlDialog.vue'
import QuotationActionSummary from './QuotationActionSummary.vue'
import { useQuotationActionContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationActionContext'

defineOptions({ name: 'SupplierQuotationsResourceActionDeselect', inheritAttrs: false })

const {
  show, quotationCode, dialogOpen, summary, items, blocker, error, busy, disableConfirm, openDialog, closeDialog, confirm
} = useQuotationActionContext('Deselect')
</script>
