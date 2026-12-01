<template>
  <div v-if="delivery.length">
    <MetricCards title="Incoming Delivery" :gutter="gutter || ui.gutterFallback" :items="delivery" />
  </div>
</template>

<script setup>
import MetricCards from 'components/sections/MetricCards.vue'
import { useReceivingIndexContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingIndexContext'

defineProps({ gutter: String })
const { ui, delivery } = useReceivingIndexContext()
</script>
