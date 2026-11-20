<template>
  <div v-if="visible && activeCriterion" :class="gutterClass">
    <SectionDividerLabel label="Requirement Criteria" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-tabs align="left" active-color="primary" outside-arrows mobile-arrows :model-value="activeCriterion.column"
          @update:model-value="chooseCriterion">
          <q-tab v-for="entry in criteria" :key="entry.column" no-caps :name="entry.column" :label="entry.name" />
        </q-tabs>
        <div class="text-caption">{{ activeCriterion.description }}</div>
        <q-input :key="activeCriterion.column" outlined hide-bottom-space type="number" min="1" max="10" step="any" label="Weight"
          :model-value="activeCriterion.weight" @update:model-value="setWeight(activeCriterion.column, $event)" />
        <template v-if="activeCriterion.type === 'fixed'">
          <div>
            <div class="text-subtitle2">Options</div>
            <div v-for="option in activeCriterion.options" :key="option.name" class="items-center" :class="ui.detailLineClass">
              <span :class="ui.detailKeyClass">{{ option.name }}</span>
              <q-input outlined hide-bottom-space type="number" min="0" max="10" step="any" style="width: 100px"
                :aria-label="option.name + ' points'" :model-value="option.points"
                @update:model-value="setOptionPoints(activeCriterion.column, option.name, $event)" />
            </div>
          </div>
        </template>
        <div v-else>
          <div :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">Min</span>
            <span :class="ui.detailValClass">
              {{ formatNumber(bounds[activeCriterion.column]?.min) }} · {{ formatNumber(bounds[activeCriterion.column]?.minPoints) }} pts
            </span>
          </div>
          <div :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">Max</span>
            <span :class="ui.detailValClass">
              {{ formatNumber(bounds[activeCriterion.column]?.max) }} · {{ formatNumber(bounds[activeCriterion.column]?.maxPoints) }} pts
            </span>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationEvaluationContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationEvaluationContext'

defineOptions({ name: 'SupplierQuotationsEvaluateRequirementCriteria', inheritAttrs: false })
const props = defineProps({ gutter: String, step: Number })
const {
  ui, visible, gutterClass, criteria, activeCriterion, chooseCriterion, bounds, formatNumber, setWeight, setOptionPoints
} = useQuotationEvaluationContext(props)
</script>
