<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Receiving Details" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="ui.detailGridClass">
        <div v-for="entry in reviewDetails" :key="entry.label" :class="ui.detailLineClass">
          <span :class="ui.detailKeyClass">{{ entry.label }}</span>
          <span :class="[ui.detailValClass, ui.flexWrapTextClass]">{{ entry.value }}</span>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useReceivingFormContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingFormContext'

const props = defineProps({ step: Number, gutter: String })
const { ui, visible, gutterClass, reviewDetails } = useReceivingFormContext(props)
</script>
