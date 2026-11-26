<template>
  <div :class="[attrs.class, `q-gutter-y-${attrs.gutter || ui.gutterFallback}`]">
    <SectionDividerLabel :label="title" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="pending">
        <q-skeleton type="text" width="40%" class="q-mb-sm" />
        <q-skeleton type="text" width="80%" />
      </q-card-section>

      <q-card-section v-else-if="!record" class="text-center q-py-lg">
        <q-icon name="inventory_2" :size="ui.emptyIconSize" :color="ui.emptyIconColor" class="q-mb-sm block q-mx-auto" />
        <div :class="ui.emptyTitleClass">No order totals</div>
      </q-card-section>

      <q-card-section v-else :class="ui.detailGridClass">
        <div v-for="(entry, index) in totals" :key="entry.label" :class="[ui.detailLineClass, ui.detailRowClass]"
          :style="rowDelay(index)">
          <span :class="[ui.detailKeyClass, { 'q-pl-md text-caption': entry.part }]">{{ entry.label }}</span>
          <span :class="[ui.detailValClass, { 'text-weight-bold': entry.total }]">{{ entry.value }}</span>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderView } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/View/usePurchaseOrderView'

defineOptions({ name: 'PurchaseOrdersViewOrderTotals', inheritAttrs: false })
defineProps({ title: { type: String, default: 'Order Totals' } })

const attrs = useAttrs()
const { ui, pending, record, rowDelay, totals } = usePurchaseOrderView()
</script>
