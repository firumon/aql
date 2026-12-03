<template>
  <div v-if="fulfillmentWatch.length">
    <MetricCards title="Purchase Fulfillment Watch" :gutter="gutter || ui.gutterFallback" :items="fulfillmentWatch" />
  </div>
</template>

<script setup>
import MetricCards from 'components/sections/MetricCards.vue'
import { usePurchaseIndexContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseIndexContext'

defineProps({ gutter: String })
const { ui, fulfillmentWatch } = usePurchaseIndexContext()
</script>
