<template>
  <div v-if="pipeline.length" :class="attrs.class">
    <WorkflowFunnel :items="pipeline" title="Order Pipeline" />
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import WorkflowFunnel from 'components/sections/WorkflowFunnel.vue'
import { usePurchaseOrderIndexContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderIndexContext'

defineOptions({ name: 'PurchaseOrdersIndexOrderPipeline', inheritAttrs: false })

const attrs = useAttrs()
const { pipeline } = usePurchaseOrderIndexContext()
</script>
