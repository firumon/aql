<template>
  <div v-if="visible && form.canApprove" :class="gutterClass">
    <SectionDividerLabel label="Approval" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <ToggleItemField header="approveOnCreate" :record="form.record" :config="approvalConfig" :model-value="form.approveOnCreate"
          @update:model-value="form.setControl('approveOnCreate', $event)">
          <TextareaField v-if="form.approveOnCreate" header="internalNote" :record="form.record" :config="internalNoteConfig"
            :model-value="form.internalNote" @update:model-value="form.setControl('internalNote', $event)" />
        </ToggleItemField>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { resolveFieldComponent } from 'src/_fields/useFieldResolver'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersOrderApproval', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass } = usePurchaseOrderFormContext(props)
const ToggleItemField = resolveFieldComponent('toggleitem', 'add')
const TextareaField = resolveFieldComponent('textarea', 'add')
const approvalConfig = {
  label: 'Mark as Approved', caption: 'Save this order as internally approved right away.', 'aria-label': 'Mark as Approved'
}
const internalNoteConfig = { label: 'Internal Note', hideBottomSpace: true, rows: 4 }
</script>
