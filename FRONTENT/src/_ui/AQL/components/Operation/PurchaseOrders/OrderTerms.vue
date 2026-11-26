<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Commercial Terms" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="!form.terms.length" :class="ui.emptyCaptionClass">No commercial terms are set up.</q-card-section>
      <q-list v-else separator>
        <q-item v-for="term in form.terms" :key="term.column">
          <q-item-section>
            <ToggleItemField :header="term.column" :record="form.record" :config="termConfigs.get(term.column)"
              :model-value="term.enabled" @update:model-value="form.setTerm(term, $event ? {} : false)">
              <div v-if="term.enabled" :class="gutterClass">
                <template v-if="term.type === 'fixed'">
                  <div class="row q-gutter-sm">
                    <q-checkbox v-for="option in term.options" :key="option" :label="option" :model-value="term.selected.includes(option)"
                      @update:model-value="form.toggleTermOption(term, option, $event)" />
                  </div>
                  <div v-if="term.error" class="text-negative text-caption" role="alert">{{ term.error }}</div>
                </template>
                <template v-else>
                  <q-input outlined hide-bottom-space type="number" step="any" label="Value" :model-value="term.answer?.value"
                    :error="Boolean(term.error)" :error-message="term.error" @update:model-value="form.setTerm(term, { value: $event })" />
                  <q-input outlined hide-bottom-space type="textarea" rows="4" label="Note" :model-value="term.answer?.note"
                    @update:model-value="form.setTerm(term, { note: $event })" />
                </template>
              </div>
            </ToggleItemField>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { resolveFieldComponent } from 'src/_fields/useFieldResolver'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersOrderTerms', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass } = usePurchaseOrderFormContext(props)
const ToggleItemField = resolveFieldComponent('toggleitem', 'add')
const termConfigs = computed(previous => new Map((form.value.terms || []).map(({ column, name, description }) => {
  const current = previous?.get(column)
  const config = current && current.label === name && current.caption === description
    ? current : { label: name, caption: description, 'aria-label': name }
  return [column, config]
})))
</script>
