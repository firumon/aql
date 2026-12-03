<template>
  <q-banner v-if="session?.editing && !session?.loading?.value && (!session?.canWrite?.value || !session?.seeded?.value)"
    rounded class="bg-grey-2">
    <template v-if="!session?.original?.value">This purchase could not be loaded.</template>
    <template v-else-if="!session?.canWrite?.value">Only active draft purchases can be edited by users with edit access.</template>
    <template v-else-if="!session?.canReadItems?.value">You need read access to purchase items to edit this purchase.</template>
    <template v-else>The purchase items are not available.</template>
  </q-banner>
</template>

<script setup>
import { usePurchaseFormContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

defineOptions({ name: 'PurchasesEditLockBanner' })
const props = defineProps({ gutter: String })
const { session } = usePurchaseFormContext(props)
</script>
