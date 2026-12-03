<template>
  <div v-if="purchase && needsWarehouse && canUse" :class="gutterClass">
    <SectionDividerLabel label="Destination Warehouse" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <q-select v-model="warehouseCode" :options="warehouseOptions" label="Warehouse *" outlined emit-value map-options
          :disable="saving" :error="!warehouseCode" error-message="Select a warehouse to post stock" />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchasePostStockContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchasePostStockContext'

const props = defineProps({ gutter: String })

const { purchase, needsWarehouse, canUse, warehouseCode, warehouseOptions, saving, gutterClass, ui } = usePurchasePostStockContext(props)
</script>
