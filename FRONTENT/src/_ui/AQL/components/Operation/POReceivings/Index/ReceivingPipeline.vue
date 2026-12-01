<template>
  <div v-if="pipeline.some(stage => stage.count)">
    <WorkflowFunnel title="Receiving Pipeline" :items="pipeline" />
  </div>
</template>

<script setup>
import WorkflowFunnel from 'components/sections/WorkflowFunnel.vue'
import { useReceivingIndexContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingIndexContext'

const { pipeline } = useReceivingIndexContext()
</script>
