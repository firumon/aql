<template>
  <div v-if="visible && (form.direct || showToggle || form.hasFinancialErrors)" :class="gutterClass">
    <SectionDividerLabel label="PO Financials" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <component :is="showToggle ? ToggleItemField : 'div'" v-bind="financialToggleProps"
          @update:model-value="form.setControl('adjustFinancials', $event)">
          <div v-if="form.direct || form.adjustFinancials || form.hasFinancialErrors" :class="gutterClass">
            <div class="row" :class="columnGutterClass">
              <div v-for="field in form.financials" :key="field.key" class="col-4">
                <q-input outlined hide-bottom-space type="number" min="0" step="any" :label="field.label"
                  :model-value="form.record[field.key]" :error="Boolean(form.errors[field.key])" :error-message="form.errors[field.key]"
                  @update:model-value="form.set(field.key, $event)" />
              </div>
            </div>
            <div class="text-weight-medium">Extra Charges</div>
            <div>
              <div class="row" :class="gridClass">
                <div v-for="charge in form.chargeFields" :key="charge.key" class="col-6">
                  <q-input outlined hide-bottom-space type="number" min="0" step="any" :label="charge.label" :model-value="charge.value"
                    :error="Boolean(form.errors['ExtraChargesBreakup.' + charge.key])"
                    :error-message="form.errors['ExtraChargesBreakup.' + charge.key]"
                    @update:model-value="form.setCharge(charge.key, $event)" />
                </div>
              </div>
            </div>
          </div>
        </component>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { resolveFieldComponent } from 'src/_fields/useFieldResolver'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersOrderFinancials', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass, gridClass, columnGutterClass } = usePurchaseOrderFormContext(props)
const ToggleItemField = resolveFieldComponent('toggleitem', 'add')
const financialConfig = {
  label: 'Adjust Financials', caption: 'Edit discount, tax, recoverable tax, or extra charges for this order.',
  'aria-label': 'Adjust Financials'
}
const showToggle = computed(() => !form.value.direct && form.value.canAdjustFinancials)
const financialToggleProps = computed(() => showToggle.value ? {
  modelValue: form.value.adjustFinancials, record: form.value.record, config: financialConfig, header: 'adjustFinancials'
} : {})
</script>
