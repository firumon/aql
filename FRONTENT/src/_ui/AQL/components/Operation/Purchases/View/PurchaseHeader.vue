<template>
  <div v-if="record || pending" :class="gutterClass">
    <SectionDividerLabel :label="title" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="pending && !record">
        <q-skeleton type="text" width="40%" class="q-mb-sm" />
        <q-skeleton type="text" width="80%" />
      </q-card-section>
      <q-card-section v-else :class="ui.detailGridClass">
        <div class="items-center" :class="[ui.detailLineClass, ui.detailRowClass]" :style="rowDelay(0)">
          <span :class="ui.detailKeyClass">Progress</span>
          <q-chip class="q-ma-none" :color="progress.color" :icon="progress.icon" text-color="white" :label="progress.label" />
        </div>
        <div v-if="showChannelStatuses" class="items-center" :class="[ui.detailLineClass, ui.detailRowClass]" :style="rowDelay(1)">
          <span :class="ui.detailKeyClass">Stock Status</span>
          <q-chip class="q-ma-none" :color="stockStatus.color" :icon="stockStatus.icon" text-color="white" :label="stockStatus.label" />
        </div>
        <div v-if="showChannelStatuses" class="items-center" :class="[ui.detailLineClass, ui.detailRowClass]" :style="rowDelay(2)">
          <span :class="ui.detailKeyClass">Payment Status</span>
          <q-chip class="q-ma-none" :color="paymentStatus.color" :icon="paymentStatus.icon" text-color="white" :label="paymentStatus.label" />
        </div>
        <div v-for="(entry, index) in header" :key="entry.label" :class="[ui.detailLineClass, ui.detailRowClass]"
          :style="rowDelay(index + 3)">
          <span :class="ui.detailKeyClass">{{ entry.label }}</span>
          <span :class="[ui.detailValClass, ui.flexWrapTextClass]">{{ entry.value }}</span>
        </div>
        <div v-if="record.Remarks" :class="[ui.detailLineClass, ui.detailRowClass]"
          :style="rowDelay(header.length + 3)">
          <span :class="ui.detailKeyClass">Remarks</span>
          <span :class="[ui.detailValClass, ui.flexWrapTextClass]" style="white-space: pre-line">{{ record.Remarks }}</span>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseViewContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseViewContext'

const props = defineProps({ gutter: String, title: { type: String, default: 'Purchase Details' } })
const {
  ui, record, pending, gutterClass, rowDelay, header, progress, stockStatus, paymentStatus, showChannelStatuses
} = usePurchaseViewContext(props)
</script>
