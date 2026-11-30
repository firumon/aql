<template>
  <div v-if="visible && canVerify" :class="gutterClass">
    <SectionDividerLabel label="Verification" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <ToggleItemField header="verifyOnCreate" :record="record" :config="toggleConfig" :model-value="verifyOnCreate"
          @update:model-value="setVerification('verifyOnCreate', $event)">
          <TextareaField v-if="verifyOnCreate" header="verificationComment" :record="record" :config="commentConfig"
            :model-value="verificationComment" @update:model-value="setVerification('verificationComment', $event)" />
        </ToggleItemField>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { resolveFieldComponent } from 'src/_fields/useFieldResolver'
import { useQuotationCaptureContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

defineOptions({ name: 'SupplierQuotationsQuotationVerification', inheritAttrs: false })
const props = defineProps({ step: [Number, String], gutter: String })
const { ui, gutterClass, visible, record, canVerify, verifyOnCreate, verificationComment, setVerification } =
  useQuotationCaptureContext(props)
const ToggleItemField = resolveFieldComponent('toggleitem', 'add')
const TextareaField = resolveFieldComponent('textarea', 'add')
const toggleConfig = { label: 'Mark as Verified', 'aria-label': 'Mark as Verified' }
const commentConfig = { label: 'Verification Comment', hideBottomSpace: true, rows: 4 }
</script>
