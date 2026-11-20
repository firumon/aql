<template>
  <q-banner v-if="original?.Code && !canWrite" rounded class="bg-grey-2">
    Only an active received quotation can be edited.
  </q-banner>
</template>

<script setup>
import { useQuotationCaptureContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

const { original, canWrite } = useQuotationCaptureContext({})
</script>
