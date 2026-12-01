<template>
  <div v-if="settlement.length">
    <MetricCards title="Item Settlement Watch" :gutter="gutter || ui.gutterFallback" :items="settlement" />
  </div>
</template>

<script setup>
import MetricCards from 'components/sections/MetricCards.vue'
import { useReceivingIndexContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingIndexContext'

defineProps({ gutter: String })
const { ui, settlement } = useReceivingIndexContext()
</script>
