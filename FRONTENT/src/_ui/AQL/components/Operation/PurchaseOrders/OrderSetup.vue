<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Basic PO Details" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-select v-if="form.direct" outlined emit-value map-options hide-bottom-space label="Currency"
          option-value="code" option-label="code" :options="form.currencies" :model-value="form.record.Currency"
          :error="Boolean(form.stepOneErrors.Currency)" :error-message="form.stepOneErrors.Currency"
          @blur="form.touched.add('Currency')" @update:model-value="form.set('Currency', $event)" />
        <q-select outlined emit-value map-options hide-bottom-space label="Ship-to Warehouse" :options="form.warehouseOptions"
          :model-value="form.record.ShipToWarehouseCode" :error="Boolean(form.stepOneErrors.ShipToWarehouseCode)"
          :error-message="form.stepOneErrors.ShipToWarehouseCode"
          @blur="form.touched.add('ShipToWarehouseCode')" @update:model-value="form.set('ShipToWarehouseCode', $event)" />
        <div class="row" :class="columnGutterClass">
          <div class="col-6">
            <q-input outlined clearable hide-bottom-space type="number" inputmode="numeric" min="0" step="1"
              label="Delivery Days" :model-value="form.deliveryDays" @update:model-value="form.setDeliveryDays($event)" />
          </div>
          <div class="col-6">
            <AbstractDate outlined clearable hide-bottom-space label="Expected Delivery Date"
              :model-value="form.record.ExpectedDeliveryDate || ''" :error="Boolean(form.stepOneErrors.ExpectedDeliveryDate)"
              :error-message="form.stepOneErrors.ExpectedDeliveryDate"
              @blur="form.touched.add('ExpectedDeliveryDate')" @update:model-value="form.set('ExpectedDeliveryDate', $event)" />
          </div>
        </div>
        <q-input outlined hide-bottom-space type="textarea" rows="2" label="Remarks" :model-value="form.record.Remarks"
          @update:model-value="form.set('Remarks', $event)" />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import AbstractDate from 'components/abstract/Date.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersOrderSetup', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass, columnGutterClass } = usePurchaseOrderFormContext(props)
</script>
