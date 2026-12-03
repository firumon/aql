<template>
  <div v-if="spendWatch.length">
    <MetricCards title="Purchase Spend Watch" :gutter="gutter || ui.gutterFallback" :items="spendWatch" />
  </div>
</template>

<script setup>
import MetricCards from 'components/sections/MetricCards.vue'
import { usePurchaseIndexContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseIndexContext'

defineProps({ gutter: String })
const { ui, spendWatch } = usePurchaseIndexContext()
</script>
