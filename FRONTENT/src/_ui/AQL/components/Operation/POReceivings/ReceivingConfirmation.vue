<template>
  <div v-if="visible && canConfirm" :class="gutterClass">
    <SectionDividerLabel label="Confirmation" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <ToggleItemField header="confirmOnCreate" :record="record" :config="toggleConfig" :model-value="confirm"
          @update:model-value="setConfirm">
          <TextareaField v-if="confirm" header="confirmationComment" :record="record" :config="commentConfig"
            :model-value="comment" @update:model-value="setComment" />
        </ToggleItemField>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useReceivingFormContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingFormContext'

const props = defineProps({ step: Number, gutter: String })
const { ui, visible, gutterClass, canConfirm, record, confirm, comment, setConfirm, setComment, input } = useReceivingFormContext(props)
const ToggleItemField = input('toggleitem')
const TextareaField = input('textarea')
const toggleConfig = { label: 'Mark as Confirmed', caption: 'Confirm this inspection when it is saved.' }
const commentConfig = { label: 'Confirmation Comment', hideBottomSpace: true, rows: 4 }
</script>
