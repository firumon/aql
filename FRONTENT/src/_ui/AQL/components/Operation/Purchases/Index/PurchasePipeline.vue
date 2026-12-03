<template>
  <div v-if="pipeline.some(stage => stage.count)">
    <WorkflowFunnel title="Purchase Pipeline" :items="pipeline" />
  </div>
</template>

<script setup>
import WorkflowFunnel from 'components/sections/WorkflowFunnel.vue'
import { usePurchaseIndexContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseIndexContext'

const { pipeline } = usePurchaseIndexContext()
</script>
