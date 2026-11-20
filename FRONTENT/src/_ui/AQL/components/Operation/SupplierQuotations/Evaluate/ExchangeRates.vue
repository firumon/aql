<template>
  <div v-if="visible && rates.length" :class="gutterClass">
    <SectionDividerLabel label="Exchange Rates" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <div class="text-caption">Comparison currency {{ baseCurrency }}</div>
        <div v-for="(row, index) in rates" :key="index" class="row" :class="gridClass">
          <div v-for="entry in row.entries" :key="entry.code" :class="row.columnClass">
            <q-input outlined stack-label hide-bottom-space type="number" step="any" min="0" :label="entry.code"
              :model-value="entry.factor" @update:model-value="setCurrencyFactor(entry.code, $event)" />
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationEvaluationContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationEvaluationContext'

defineOptions({ name: 'SupplierQuotationsEvaluateExchangeRates', inheritAttrs: false })
const props = defineProps({ gutter: String, step: Number })
const {
  ui, visible, gutterClass, gridClass, rates, baseCurrency, setCurrencyFactor
} = useQuotationEvaluationContext(props)
</script>
