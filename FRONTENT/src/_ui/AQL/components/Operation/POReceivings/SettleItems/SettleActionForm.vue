<template>
  <div v-if="selectedCodes.length" :class="gutterClass">
    <SectionDividerLabel label="Settlement Action" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-banner v-if="!actions.length" rounded class="bg-orange-1">These items share no permitted action. Clear a tick to try again.</q-banner>
        <q-select v-else outlined emit-value map-options hide-bottom-space label="Action" :options="actions"
          :model-value="selectedAction || null" :disable="saving || actions.length === 1" @update:model-value="action = $event" />
        <q-input v-model="comment" outlined type="textarea" rows="2" label="Settlement Comment" :disable="saving" />
        <q-banner v-if="gate" rounded class="bg-orange-1" role="alert">{{ gate }}</q-banner>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useReceivingSettleContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingSettleContext'

const props = defineProps({ gutter: String })
const { ui, gutterClass, selectedCodes, actions, selectedAction, action, comment, gate, saving } = useReceivingSettleContext(props)
</script>
