<template>
  <div v-if="canEdit">
    <SectionDividerLabel :label="title" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <component :is="TextareaField" v-model="comment" header="editComment" :config="field" />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useConsumptionEditComment } from 'src/_ui/AQL/composables/Operation/OutletConsumptions/Edit/useConsumptionEditContext'

defineOptions({ name: 'OutletConsumptionsEditEditComment', inheritAttrs: false })
defineProps({ title: String })

const { ui, canEdit, comment, TextareaField } = useConsumptionEditComment()
const field = { label: 'Reason (required)', required: true, rows: 3 }
</script>
