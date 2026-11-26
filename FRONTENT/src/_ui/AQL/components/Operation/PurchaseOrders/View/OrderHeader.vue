<template>
  <div :class="[attrs.class, `q-gutter-y-${attrs.gutter || ui.gutterFallback}`]">
    <SectionDividerLabel :label="title" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="pending">
        <q-skeleton type="text" width="40%" class="q-mb-sm" />
        <q-skeleton type="text" width="80%" />
      </q-card-section>

      <q-card-section v-else-if="!record" class="text-center q-py-lg">
        <q-icon name="receipt_long" :size="ui.emptyIconSize" :color="ui.emptyIconColor" class="q-mb-sm block q-mx-auto" />
        <div :class="ui.emptyTitleClass">No purchase order</div>
      </q-card-section>

      <q-card-section v-else :class="ui.detailGridClass">
        <div class="items-center" :class="[ui.detailLineClass, ui.detailRowClass]" :style="rowDelay(0)">
          <span :class="ui.detailKeyClass">Progress</span>
          <q-chip v-if="progress.label" class="q-ma-none" :color="progress.color" :icon="progress.icon"
            text-color="white" :label="progress.label" />
        </div>

        <div v-for="(entry, index) in header" :key="entry.label" :class="[ui.detailLineClass, ui.detailRowClass]"
          :style="rowDelay(index + 1)">
          <span :class="ui.detailKeyClass">{{ entry.label }}</span>
          <span :class="[ui.detailValClass, ui.flexWrapTextClass]">{{ entry.value || '—' }}</span>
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

        <div v-if="record.Remarks" :class="[ui.detailLineClass, ui.detailRowClass]" :style="rowDelay(header.length + linkedRecords.length + 1)">
          <span :class="ui.detailKeyClass">Remarks</span>
          <span :class="[ui.detailValClass, ui.flexWrapTextClass]" style="white-space: pre-line">{{ record.Remarks }}</span>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderView } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/View/usePurchaseOrderView'

defineOptions({ name: 'PurchaseOrdersViewOrderHeader', inheritAttrs: false })
defineProps({ title: { type: String, default: 'Order Details' } })

const attrs = useAttrs()
const { ui, pending, record, rowDelay, progress, header, linkedRecords, openLink } = usePurchaseOrderView()
</script>
