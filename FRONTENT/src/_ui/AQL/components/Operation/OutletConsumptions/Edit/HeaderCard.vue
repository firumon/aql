<template>
  <div v-if="header">
    <SectionDividerLabel :label="title" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <div :class="ui.detailGridClass">
          <div :class="[ui.detailLineClass, ui.detailRowClass]" :style="rowDelay(0)">
            <span :class="ui.detailKeyClass">Progress</span>
            <span class="row justify-end items-center" :class="ui.detailValClass">
              <q-icon :name="header.progress.icon" :color="header.progress.color" size="16px" class="q-mr-xs" />
              <q-badge rounded :label="header.progress.label" :color="header.progress.color" />
            </span>
          </div>
          <div v-for="(line, index) in header.lines" :key="line.label" :class="[ui.detailLineClass, ui.detailRowClass]"
            :style="rowDelay(index + 1)">
            <span :class="ui.detailKeyClass">{{ line.label }}</span>
            <span :class="ui.detailValClass">{{ line.value || '—' }}</span>
          </div>
        </div>
        <div v-if="header.hasRestocks" class="text-caption text-grey-8 q-mt-sm">
          Linked restocks keep their saved details.
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useConsumptionEditHeader } from 'src/_ui/AQL/composables/Operation/OutletConsumptions/Edit/useConsumptionEditContext'

defineOptions({ name: 'OutletConsumptionsEditHeaderCard', inheritAttrs: false })
defineProps({ title: String })

const { ui, header, rowDelay } = useConsumptionEditHeader()
</script>
