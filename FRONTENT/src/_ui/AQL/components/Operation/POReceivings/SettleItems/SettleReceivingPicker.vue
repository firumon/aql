<template>
  <div :class="gutterClass">
    <SectionDividerLabel label="PO Receiving" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-select v-if="!bound" outlined emit-value map-options clearable label="Select a Receiving" :options="choices"
          :model-value="code || null" :disable="saving" @update:model-value="select">
          <template #no-option>
            <q-item><q-item-section>No receivings are open for settlement.</q-item-section></q-item>
          </template>
        </q-select>
        <div v-if="details" :class="ui.detailGridClass">
          <div :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">{{ details.code }}</span>
            <span :class="ui.detailValClass"><q-badge rounded :color="details.color" :label="details.progress" /></span>
          </div>
          <div v-if="details.label" class="text-caption text-grey-7">{{ details.label }}</div>
        </div>
        <q-banner v-if="code && !details" rounded class="bg-grey-2">The receiving is not available.</q-banner>
        <q-banner v-else-if="details && !canUse" rounded class="bg-orange-1">You do not have access to settle this receiving.</q-banner>
        <q-banner v-else-if="details && !open" rounded class="bg-grey-2">This receiving is closed for settlement.</q-banner>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useReceivingSettleContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingSettleContext'

const props = defineProps({ gutter: String })
const { ui, gutterClass, bound, choices, code, details, canUse, open, saving, select } = useReceivingSettleContext(props)
</script>
