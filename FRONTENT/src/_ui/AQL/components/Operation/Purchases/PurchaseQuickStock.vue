<template>
  <div
    v-if="isActive && !session.editing && session.confirmOnCreate.value && session.hasWarehouse.value && session.canPostStock.value"
    :class="gutterClass"
  >
    <SectionDividerLabel label="Warehouse Stock" icon="warehouse" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-toggle label="Post all items to Warehouse now" :model-value="session.postStockOnCreate.value"
          :disable="!session.working.value" @update:model-value="session.postStockOnCreate.value = $event" />
        <div class="text-caption text-grey-7">
          <template v-if="session.postStockOnCreate.value">
            All purchased quantities will be added to {{ session.source.warehouseName(session.record.value.WarehouseCode) }} immediately.
          </template>
          <template v-else>
            Items will stay Pending Stock. You can post stock later via Post Stock.
          </template>
        </div>

        <q-input v-if="session.postStockOnCreate.value" outlined label="Storage Name"
          :model-value="session.stockStorageName.value" placeholder="_default" :readonly="!session.working.value"
          @update:model-value="session.stockStorageName.value = $event" />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseFormContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

defineOptions({ name: 'PurchaseQuickStock' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 3 }
})
const { session, ui, gutterClass, isActive } = usePurchaseFormContext(props)
</script>
