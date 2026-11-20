<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Quotation Evaluation & Selection" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-select outlined multiple emit-value map-options hide-bottom-space ref="fulfillmentSelect" label="Fulfillment checks"
          :options="fulfillmentOptions" :model-value="fulfillmentFilter" @update:model-value="setFulfillmentFilter">
          <template #selected>
            <div class="ellipsis full-width">{{ fulfillmentLabels }}</div>
          </template>
          <template #option="{ itemProps, opt, selected, toggleOption }">
            <q-item v-bind="itemProps">
              <q-item-section side>
                <q-checkbox aria-hidden="true" :tabindex="-1" :model-value="selected"
                  @update:model-value="toggleOption(opt)" />
              </q-item-section>
              <q-item-section>{{ opt.label }}</q-item-section>
            </q-item>
          </template>
          <template #after-options>
            <div class="row justify-end q-pa-xs">
              <q-btn flat color="primary" label="OK" @click="fulfillmentSelect?.hidePopup()" />
            </div>
          </template>
        </q-select>
        <q-list v-if="rankedQuotations.length" separator>
          <q-item v-for="row in rankedQuotations" :key="row.Code" class="q-px-none">
            <q-item-section>
              <div class="row items-center justify-between no-wrap">
                <q-checkbox class="col text-weight-medium" :label="row.$supplier?.Name || row.SupplierCode"
                  :disable="!row.canStage" :model-value="selectedCodes.has(row.Code)"
                  @update:model-value="setSelected(row.Code, $event)" />
                <span class="q-ml-sm text-weight-medium text-no-wrap">{{ formatNumber(row.score) }}/100</span>
              </div>
              <q-item-label caption class="full-width">
                <span v-for="entry in fulfillmentOptions" :key="entry.value" class="inline-block q-mr-sm">
                  {{ fulfillmentMarks[row[entry.value]] || '⚠️' }} {{ entry.label }}
                </span>
              </q-item-label>
              <div class="row items-center justify-between no-wrap q-mt-xs">
                <q-item-label caption>
                  {{ row.PartialQuoting === 'Yes' ? '⚠️ Partial Quoting' : '✅ Whole Quote' }} · {{ progressLabel(row.Progress) }}
                </q-item-label>
                <span class="q-ml-sm text-weight-medium text-no-wrap">{{ money(row.convertedTotal, row.baseCurrency) }}</span>
              </div>
            </q-item-section>
          </q-item>
        </q-list>
        <div v-else :class="ui.emptyCaptionClass">No quotes match these checks.</div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { computed, useTemplateRef } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationEvaluationContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationEvaluationContext'

defineOptions({ name: 'SupplierQuotationsEvaluateRankedQuotations', inheritAttrs: false })
const props = defineProps({ gutter: String, step: Number })
const {
  ui, visible, gutterClass, rankedQuotations, fulfillmentFilter, setFulfillmentFilter, fulfillmentOptions, selectedCodes, setSelected,
  progressLabel, fulfillmentMarks, formatNumber, money
} = useQuotationEvaluationContext(props)
const fulfillmentSelect = useTemplateRef('fulfillmentSelect')
const fulfillmentLabels = computed(() => fulfillmentOptions
  .filter(option => fulfillmentFilter.value.includes(option.value)).map(option => option.label).join(', '))
</script>
