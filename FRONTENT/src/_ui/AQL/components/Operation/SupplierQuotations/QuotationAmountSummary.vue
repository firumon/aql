<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Summary" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="ui.detailGridClass">
        <div v-for="entry in totals" :key="entry.label" :class="ui.detailLineClass">
          <span :class="ui.detailKeyClass">{{ entry.label }}</span>
          <span :class="ui.detailValClass">{{ entry.value }}</span>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationCaptureContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

defineOptions({ name: 'SupplierQuotationsQuotationAmountSummary', inheritAttrs: false })
const props = defineProps({ step: [Number, String], gutter: String })
const { ui, visible, gutterClass, totals } = useQuotationCaptureContext(props)
</script>
