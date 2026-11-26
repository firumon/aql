<template>
  <q-banner v-if="form.editing && !form.loading && (!form.canWrite || !form.seeded)" rounded class="bg-grey-2">
    <template v-if="!form.original">This purchase order could not be loaded.</template>
    <template v-else-if="!form.canWrite">Only active purchase orders at Created can be edited by users with edit access.</template>
    <template v-else-if="!form.canReadItems">You need read access to purchase order items to edit this order.</template>
    <template v-else>The purchase order items are not available.</template>
  </q-banner>
</template>

<script setup>
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersEditLockBanner' })
const { form } = usePurchaseOrderFormContext({})
</script>
