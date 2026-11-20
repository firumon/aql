<template>
  <div v-if="expiry.length" :class="attrs.class"><MetricCards :gutter="gutter" :items="expiry" title="Quotation Expiry" /></div>
</template>

<script setup>
import { useAttrs } from 'vue'
import MetricCards from 'components/sections/MetricCards.vue'
import { useQuotationIndexContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationIndexContext'

defineOptions({ name: 'SupplierQuotationsIndexQuotationExpiry', inheritAttrs: false })
defineProps({ gutter: { type: [String, Function], default: '' } })
const attrs = useAttrs()
const { expiry } = useQuotationIndexContext()
</script>
