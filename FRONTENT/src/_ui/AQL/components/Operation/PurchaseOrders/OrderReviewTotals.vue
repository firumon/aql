<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Order Totals" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="ui.detailGridClass">
        <div v-for="entry in form.totals" :key="entry.key" :class="ui.detailLineClass">
          <span :class="ui.detailKeyClass">{{ entry.label }}</span>
          <span :class="ui.detailValClass">{{ entry.value }}</span>
        </div>
        <div v-for="entry in form.chargeLines" :key="entry.key" :class="ui.detailLineClass">
          <span class="q-pl-md text-caption" :class="ui.detailKeyClass">{{ entry.label }}</span>
          <span :class="ui.detailValClass">{{ entry.value }}</span>
        </div>
        <div :class="ui.detailLineClass">
          <span class="text-weight-bold" :class="ui.detailKeyClass">Total Amount</span>
          <span class="text-weight-bold" :class="ui.detailValClass">{{ form.total }}</span>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersOrderReviewTotals', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass } = usePurchaseOrderFormContext(props)
</script>
