<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Inspection Summary" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="ui.detailGridClass">
        <div :class="ui.detailLineClass">
          <span :class="ui.detailKeyClass">Item Entries</span><span :class="ui.detailValClass">{{ result.count }}</span>
        </div>
        <div :class="ui.detailLineClass">
          <span :class="ui.detailKeyClass">Accepted Qty</span><span :class="ui.detailValClass">{{ result.accepted }}</span>
        </div>
        <div :class="ui.detailLineClass">
          <span :class="ui.detailKeyClass">Rejected Qty</span><span :class="ui.detailValClass">{{ result.rejected }}</span>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useReceivingFormContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingFormContext'

const props = defineProps({ step: Number, gutter: String })
const { ui, visible, gutterClass, result } = useReceivingFormContext(props)
</script>
