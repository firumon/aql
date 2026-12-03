<template>
  <div v-if="record || pending" :class="gutterClass">
    <SectionDividerLabel label="Financial Summary" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="pending && !record">
        <q-skeleton type="text" width="40%" />
        <q-skeleton type="text" width="80%" />
      </q-card-section>
      <q-card-section v-else :class="ui.detailGridClass">
        <div v-for="(entry, index) in totals.lines" :key="entry.label" :class="[ui.detailLineClass, ui.detailRowClass]"
          :style="rowDelay(index)">
          <span :class="ui.detailKeyClass">{{ entry.label }}</span>
          <span :class="[ui.detailValClass, ui.flexWrapTextClass]">{{ entry.value }}</span>
        </div>
        <template v-if="totals.taxDetails.length">
          <q-separator class="q-my-xs" />
          <div v-for="(tax, index) in totals.taxDetails" :key="tax.code || tax.name"
            :class="[ui.detailLineClass, ui.detailRowClass]" :style="rowDelay(totals.lines.length + index)">
            <span :class="ui.detailKeyClass">{{ tax.name }} (on {{ tax.taxable }})</span>
            <span :class="[ui.detailValClass, ui.flexWrapTextClass]">{{ tax.tax }}</span>
          </div>
        </template>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseViewContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseViewContext'

const props = defineProps({ gutter: String })
const { ui, record, pending, gutterClass, rowDelay, totals } = usePurchaseViewContext(props)
</script>
