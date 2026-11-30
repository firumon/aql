<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Order Details" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="ui.detailGridClass">
        <div v-for="entry in form.summary" :key="entry.label" :class="ui.detailLineClass">
          <span :class="ui.detailKeyClass">{{ entry.label }}</span>
          <span :class="[ui.detailValClass, ui.flexWrapTextClass]" style="white-space: pre-line">{{ entry.value || '—' }}</span>
        </div>
        <div v-if="form.canReadQuotes && !form.direct" :class="ui.detailLineClass">
          <span :class="ui.detailKeyClass">Linked Quotations</span>
          <div class="row q-gutter-sm justify-end" :class="ui.detailValClass">
            <q-chip v-for="code in form.quotationCodes" :key="code" outline class="q-mr-none q-mb-none" :label="code" />
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersOrderReviewDetails', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass } = usePurchaseOrderFormContext(props)
</script>
