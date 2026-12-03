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

        <component v-if="session.postStockOnCreate.value" :is="OpenSelectField"
          :model-value="session.stockStorageName.value || '_default'" :record="session.record.value"
          :config="storageFieldConfig" header="Storage Name"
          @update:model-value="val => { session.stockStorageName.value = val || '_default' }" />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { resolveFieldComponent } from 'src/_fields/useFieldResolver'
import { usePurchaseFormContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

defineOptions({ name: 'PurchaseQuickStock' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 3 }
})
const { session, ui, gutterClass, isActive } = usePurchaseFormContext(props)
const OpenSelectField = resolveFieldComponent('openselect', 'add')
const storageFieldConfig = computed(() => ({
  label: 'Storage Name',
  options: session.storageOptions.value,
  freeTextLabel: 'Add New Storage',
  hideBottomSpace: true,
  disable: !session.working.value
}))
</script>
