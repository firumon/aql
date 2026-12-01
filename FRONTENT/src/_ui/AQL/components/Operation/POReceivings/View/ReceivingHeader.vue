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
        <div v-for="(entry, index) in header" :key="entry.label" :class="[ui.detailLineClass, ui.detailRowClass]"
          :style="rowDelay(index + 1)">
          <span :class="ui.detailKeyClass">{{ entry.label }}</span>
          <span :class="[ui.detailValClass, ui.flexWrapTextClass]">{{ entry.value }}</span>
        </div>
        <div v-for="(link, index) in linkedRecords" :key="link.field" :class="[ui.detailLineClass, ui.detailRowClass]"
          :style="rowDelay(header.length + index + 1)">
          <span :class="ui.detailKeyClass">{{ link.label }}</span>
          <div class="row items-center justify-end" :class="[ui.detailValClass, ui.flexWrapTextClass]">
            <template v-for="code in link.codes" :key="code">
              <q-chip v-if="link.clickable" clickable outline color="primary" :label="code" @click="openLink(link, code)" />
              <q-chip v-else outline color="grey-7" :label="code" />
            </template>
          </div>
        </div>
        <div v-if="record.Remarks" :class="[ui.detailLineClass, ui.detailRowClass]"
          :style="rowDelay(header.length + linkedRecords.length + 1)">
          <span :class="ui.detailKeyClass">Remarks</span>
          <span :class="[ui.detailValClass, ui.flexWrapTextClass]" style="white-space: pre-line">{{ record.Remarks }}</span>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useReceivingView } from 'src/_ui/AQL/composables/Operation/POReceivings/View/useReceivingView'

const props = defineProps({ gutter: String, title: { type: String, default: 'Receiving Details' } })
const { ui, record, pending, gutterClass, rowDelay, header, progress, linkedRecords, openLink } = useReceivingView(props)
</script>
