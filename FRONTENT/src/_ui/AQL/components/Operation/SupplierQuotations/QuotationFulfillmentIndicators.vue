<template>
  <div v-if="visible && linked" :class="gutterClass">
    <SectionDividerLabel label="Fulfillment" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <div class="row q-gutter-sm">
          <q-chip v-for="entry in fulfillments" :key="entry.label" outline class="q-mr-none q-mb-none"
            :color="entry.value === 'Yes' ? 'positive' : entry.value === 'No' ? 'negative' : entry.value === 'Partial' ? 'warning' : 'grey-7'">
            <span class="q-mr-xs" role="img" :aria-label="entry.value || 'Not set'">
              {{ fulfillmentMarks[entry.value] || fulfillmentMarks.Partial }}
            </span>
            {{ entry.label }}
          </q-chip>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationCaptureContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

defineOptions({ name: 'SupplierQuotationsQuotationFulfillmentIndicators', inheritAttrs: false })
const props = defineProps({ step: [Number, String], gutter: String })
const { ui, visible, linked, gutterClass, fulfillments, fulfillmentMarks } = useQuotationCaptureContext(props)
</script>
