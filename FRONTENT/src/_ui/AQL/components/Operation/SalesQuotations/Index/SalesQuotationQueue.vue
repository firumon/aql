<template>
  <MetricCards title="Quotation Queue" :gutter="gutter" :items="items" />
</template>

<script setup>
import MetricCards from 'components/sections/MetricCards.vue'
import { useSalesQuotationIndexContext } from 'src/_ui/AQL/composables/Operation/SalesQuotations/Index/useSalesQuotationIndexContext'

defineProps({ gutter: String })
const { items } = useSalesQuotationIndexContext()
</script>
