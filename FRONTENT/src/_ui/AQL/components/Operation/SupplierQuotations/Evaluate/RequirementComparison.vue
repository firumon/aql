<template>
  <div v-if="visible && activeCriterion" :class="gutterClass">
    <SectionDividerLabel label="Requirement Comparison" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-select outlined emit-value map-options hide-bottom-space label="Requirement" option-value="column" option-label="name"
          :options="criteria" :model-value="activeCriterion.column" @update:model-value="chooseCriterion" />
        <q-select v-if="activeCriterion.type === 'fixed'" outlined multiple hide-bottom-space ref="optionSelect" label="Quoted options"
          :options="fixedOptions" :model-value="selectedOptions" @update:model-value="filterOptions">
          <template #selected>
            <div class="ellipsis full-width">{{ selectedOptions.join(', ') }}</div>
          </template>
          <template #option="{ itemProps, opt, selected, toggleOption }">
            <q-item v-bind="itemProps">
              <q-item-section side>
                <q-checkbox aria-hidden="true" :tabindex="-1" :model-value="selected"
                  @update:model-value="toggleOption(opt)" />
              </q-item-section>
              <q-item-section>{{ opt }}</q-item-section>
            </q-item>
          </template>
          <template #after-options>
            <div class="row justify-end q-pa-xs">
              <q-btn flat color="primary" label="OK" @click="optionSelect?.hidePopup()" />
            </div>
          </template>
        </q-select>
        <AppList separator item-class="bg-transparent" empty-text="No matching answers."
          :items="comparison" :item-bordered="false" :gutter="false" :paginate="false">
          <template #item="{ item: row }">
            <q-item-section>
              <q-item-label>{{ row.$supplier?.Name || row.SupplierCode }}</q-item-label>
              <q-item-label caption>Score {{ formatNumber(row.score) }}/100</q-item-label>
              <q-item-label v-if="row.comparison.type === 'scaled'" caption>
                Quoted {{ price(row.comparison.value, row) }}
                <span v-if="activeCriterion.monetary"> · Base {{ price(row.comparison.convertedValue, row, true) }}</span>
              </q-item-label>
            </q-item-section>
            <q-item-section side top>
              <q-chip outline class="q-ma-none">
                {{ row.comparison.type === 'fixed' ? row.comparison.option + ' / ' : '' }}{{ formatNumber(row.comparison.points) }}
                {{ row.comparison.type === 'fixed' && row.comparison.points === 1 ? 'pt' : 'pts' }}
              </q-chip>
            </q-item-section>
          </template>
        </AppList>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { useTemplateRef } from 'vue'
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationEvaluationContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationEvaluationContext'

defineOptions({ name: 'SupplierQuotationsEvaluateRequirementComparison', inheritAttrs: false })
const props = defineProps({ gutter: String, step: Number })
const {
  ui, visible, gutterClass, criteria, activeCriterion, chooseCriterion, fixedOptions, selectedOptions, filterOptions,
  comparison, price, formatNumber
} = useQuotationEvaluationContext(props)
const optionSelect = useTemplateRef('optionSelect')
</script>
