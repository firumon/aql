<template>
  <div v-if="record || pending" :class="gutterClass">
    <SectionDividerLabel label="Receiving Summary" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="pending && !record">
        <q-skeleton type="text" width="40%" />
        <q-skeleton type="text" width="80%" />
      </q-card-section>
      <q-card-section v-else :class="ui.detailGridClass">
        <div v-for="(entry, index) in summary" :key="entry.label" :class="[ui.detailLineClass, ui.detailRowClass]"
          :style="rowDelay(index)">
          <span :class="ui.detailKeyClass">{{ entry.label }}</span>
          <span :class="[ui.detailValClass, ui.flexWrapTextClass]">{{ entry.value }}</span>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useReceivingView } from 'src/_ui/AQL/composables/Operation/POReceivings/View/useReceivingView'

const props = defineProps({ gutter: String })
const { ui, record, pending, gutterClass, rowDelay, summary } = useReceivingView(props)
</script>
