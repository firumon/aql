<template>
  <div v-if="isActive && !session.editing && session.confirmOnCreate.value && session.hasWarehouse.value &&
    session.canPostStock.value && session.postStockOnCreate.value" :class="gutterClass">
    <SectionDividerLabel label="Warehouse Stock" icon="warehouse" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <div :class="ui.detailGridClass">
          <div v-for="(line, index) in lines" :key="line.label"
            :class="[ui.detailLineClass, ui.detailRowClass]" :style="rowDelay(index)">
            <span :class="ui.detailKeyClass">{{ line.label }}</span>
            <span :class="[ui.detailValClass, ui.flexWrapTextClass]">{{ line.value }}</span>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseFormContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

defineOptions({ name: 'PurchaseReviewStock' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 4 }
})
const { session, ui, gutterClass, rowDelay, isActive } = usePurchaseFormContext(props)

const lines = computed(() => {
  if (!isActive.value) return []
  return [
    { label: 'Warehouse', value: session.source.warehouseName(session.record.value.WarehouseCode) },
    { label: 'Storage', value: session.stockStorageName.value || '_default' },
    { label: 'Action', value: `Post all ${session.items.value.length} item(s) to stock on save` }
  ]
})
</script>
