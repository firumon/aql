<template>
  <div v-if="visible && requirement" :class="gutterClass">
    <SectionDividerLabel :label="requirement.name" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-select v-if="requirement.type === 'fixed'" outlined clearable emit-value map-options hide-bottom-space label="Quoted option"
          option-value="name" option-label="name" :options="requirement.options"
          :model-value="answers[requirement.column]?.option" @update:model-value="setAnswer('option', $event)" />
        <q-input v-else outlined hide-bottom-space type="number" step="any" label="Quoted value"
          :model-value="answers[requirement.column]?.value" @update:model-value="setAnswer('value', $event)" />
        <q-input outlined hide-bottom-space label="Note" type="textarea" rows="2"
          :model-value="answers[requirement.column]?.note" @update:model-value="setAnswer('note', $event)" />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationCaptureContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

defineOptions({ name: 'SupplierQuotationsRequirementAnswer', inheritAttrs: false })
const props = defineProps({ step: [Number, String], gutter: String })
const { ui, visible, gutterClass, requirement, answers, setAnswer } = useQuotationCaptureContext(props)
</script>
