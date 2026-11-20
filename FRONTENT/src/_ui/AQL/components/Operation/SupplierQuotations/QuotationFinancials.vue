<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Quote Totals and Fulfillment" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <div class="row" :class="columnGutterClass">
          <div class="col-4">
            <q-input outlined hide-bottom-space type="number" min="0" step="any" label="Discount Amount" :model-value="record.DiscountAmount"
              @update:model-value="set('DiscountAmount', $event)" />
          </div>
          <div class="col-4">
            <q-input outlined hide-bottom-space type="number" min="0" step="any" label="Tax Amount" :model-value="record.TaxAmount"
              @update:model-value="set('TaxAmount', $event)" />
          </div>
          <div class="col-4">
            <q-input outlined hide-bottom-space type="number" min="0" step="any" label="Recoverable Tax"
              :model-value="record.RecoverableTaxAmount" @update:model-value="set('RecoverableTaxAmount', $event)" />
          </div>
        </div>
        <div class="text-weight-medium">Extra charges</div>
        <div class="column">
          <div class="row" :class="gridClass">
            <div v-for="key in chargeKeys" :key="key" class="col-6">
              <q-input outlined hide-bottom-space type="number" min="0" step="any" :label="chargeLabel(key)"
                :model-value="charges[key]" @update:model-value="setCharge(key, $event)" />
            </div>
          </div>
        </div>
        <div class="column">
          <div class="row q-gutter-sm">
            <q-chip v-for="entry in fulfillments" :key="entry.label" outline class="q-mr-none q-mb-none"
              :color="entry.value === 'Yes' ? 'positive' : entry.value === 'Partial' ? 'warning' : 'grey-7'"
              :label="entry.label + ' ' + entry.value" />
          </div>
        </div>
        <div v-for="entry in totals" :key="entry.label" :class="ui.detailLineClass">
          <span :class="ui.detailKeyClass">{{ entry.label }}</span>
          <span :class="ui.detailValClass">{{ entry.value }}</span>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationCaptureContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

defineOptions({ name: 'SupplierQuotationsQuotationFinancials', inheritAttrs: false })
const props = defineProps({ step: [Number, String], gutter: String })
const {
  ui, visible, gutterClass, gridClass, record, charges, chargeKeys, chargeLabel, set, setCharge, totals, fulfillments
} = useQuotationCaptureContext(props)
const columnGutterClass = computed(() => 'q-col-gutter-x-' + (props.gutter || ui.gutterFallback))
</script>
