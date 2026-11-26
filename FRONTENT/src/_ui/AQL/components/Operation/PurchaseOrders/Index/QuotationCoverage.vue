<template>
  <div v-if="coverage.length" :class="attrs.class">
    <MetricCards :gutter="gutter || ui.gutterFallback" :items="coverage" title="Quotation Coverage" />
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import MetricCards from 'components/sections/MetricCards.vue'
import {
  usePurchaseOrderIndexContext, usePurchaseOrderIndexHydration
} from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderIndexContext'

defineOptions({ name: 'PurchaseOrdersIndexQuotationCoverage', inheritAttrs: false })
defineProps({ gutter: { type: [String, Function], default: '' } })

const attrs = useAttrs()
const { coverage, ui } = usePurchaseOrderIndexContext()
usePurchaseOrderIndexHydration()
</script>
