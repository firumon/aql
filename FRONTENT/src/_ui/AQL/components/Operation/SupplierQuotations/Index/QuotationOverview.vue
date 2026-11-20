<template>
  <div :class="attrs.class"><MetricCards :gutter="gutter" :items="overview" title="Quotation Overview" /></div>
</template>

<script setup>
import { useAttrs } from 'vue'
import MetricCards from 'components/sections/MetricCards.vue'
import { useQuotationIndexContext, useQuotationIndexHydration } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationIndexContext'

defineOptions({ name: 'SupplierQuotationsIndexQuotationOverview', inheritAttrs: false })
defineProps({ gutter: { type: [String, Function], default: '' } })
const attrs = useAttrs()
const { overview } = useQuotationIndexContext()
useQuotationIndexHydration()
</script>
