<template>
  <div v-if="canEdit && options.length">
    <SectionDividerLabel :label="title" />
    <AqlAddItemsExpansion label="Add other items" search-label="Search items" :search-threshold="1"
      :items="options" :card-class="ui.cardClass">
      <template #row="{ option }">
        <q-btn round dense color="primary" icon="add" :aria-label="`Add ${option.primary} ${option.secondary}`"
          @click="addItem(option.value)" />
      </template>
    </AqlAddItemsExpansion>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import AqlAddItemsExpansion from 'components/shared/AqlAddItemsExpansion.vue'
import { useConsumptionEditPicker } from 'src/_ui/AQL/composables/Operation/OutletConsumptions/Edit/useConsumptionEditContext'

defineOptions({ name: 'OutletConsumptionsEditAddItemPicker', inheritAttrs: false })
defineProps({ title: String })

const { ui, canEdit, options, addItem } = useConsumptionEditPicker()
</script>
