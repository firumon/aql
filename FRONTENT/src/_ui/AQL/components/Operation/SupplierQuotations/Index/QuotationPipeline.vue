<template>
  <div v-if="pipeline.length" :class="attrs.class"><WorkflowFunnel :items="pipeline" title="Quotation Pipeline" /></div>
</template>

<script setup>
import { useAttrs } from 'vue'
import WorkflowFunnel from 'components/sections/WorkflowFunnel.vue'
import { useQuotationIndexContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationIndexContext'

defineOptions({ name: 'SupplierQuotationsIndexQuotationPipeline', inheritAttrs: false })
const attrs = useAttrs()
const { pipeline } = useQuotationIndexContext()
</script>
