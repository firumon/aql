<template>
  <ResourceActionItem v-bind="$attrs" :show="show" :handler="openDialog" />
  <AqlDialog v-model="dialogOpen" persistent title="Select Quotation" icon="how_to_reg" variant="primary"
    confirm-label="Select" confirm-color="primary" cancel-label="Go Back" :show-close="false" :subtitle="quotationCode"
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

defineOptions({ name: 'SupplierQuotationsResourceActionSelect', inheritAttrs: false })

const {
  show, quotationCode, dialogOpen, summary, items, blocker, error, busy, disableConfirm, openDialog, closeDialog, confirm
} = useQuotationActionContext('Select')
</script>
