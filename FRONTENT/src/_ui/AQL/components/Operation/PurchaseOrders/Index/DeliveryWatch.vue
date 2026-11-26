<template>
  <div v-if="delivery.length" :class="attrs.class">
    <MetricCards :gutter="gutter || ui.gutterFallback" :items="delivery" title="Delivery & Spend" />
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import MetricCards from 'components/sections/MetricCards.vue'
import { usePurchaseOrderIndexContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderIndexContext'

defineOptions({ name: 'PurchaseOrdersIndexDeliveryWatch', inheritAttrs: false })
defineProps({ gutter: { type: [String, Function], default: '' } })

const attrs = useAttrs()
const { delivery, ui } = usePurchaseOrderIndexContext()
</script>
