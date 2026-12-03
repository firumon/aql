<template>
  <div v-if="isActive" :class="gutterClass">
    <SectionDividerLabel label="Purchase Details" icon="receipt_long" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <div>
          <div class="row" :class="gridClass">
            <div class="col-12 col-sm-6">
              <AbstractDate outlined hide-bottom-space label="Purchase Date *" :model-value="session.record.value.Date"
                :readonly="!session.working.value" @update:model-value="session.set('Date', $event)" />
            </div>
            <div class="col-12 col-sm-6">
              <q-select outlined hide-bottom-space clearable emit-value map-options label="Supplier (Optional)"
                :model-value="session.record.value.SupplierCode" :options="session.source.supplierOptions?.value || []"
                option-label="label" option-value="value" :readonly="!session.working.value"
                @update:model-value="session.setSupplierCode($event)" />
            </div>
          </div>
        </div>

        <q-input v-if="session.isWalkIn.value" outlined hide-bottom-space label="Walk-In Supplier Name *"
          :model-value="session.record.value.SupplierName" placeholder="Cash Supplier" :readonly="!session.working.value"
          @update:model-value="session.set('SupplierName', $event)" />

        <div>
          <div class="row" :class="gridClass">
            <div class="col-12 col-sm-6">
              <q-select outlined hide-bottom-space clearable emit-value map-options label="Warehouse (Optional)"
                :model-value="session.record.value.WarehouseCode" :options="session.source.warehouseOptions?.value || []"
                option-label="label" option-value="value" :readonly="!session.working.value"
                @update:model-value="session.set('WarehouseCode', $event)" />
            </div>
            <div class="col-12 col-sm-6">
              <q-input outlined hide-bottom-space label="Supplier Invoice No."
                :model-value="session.record.value.SupplierInvoiceNo" :readonly="!session.working.value"
                @update:model-value="session.set('SupplierInvoiceNo', $event)" />
            </div>
          </div>
        </div>

        <div>
          <div class="row items-center" :class="gridClass">
            <div class="col-12 col-sm-6">
              <q-select outlined hide-bottom-space emit-value map-options label="Currency"
                :model-value="session.record.value.Currency" :options="session.source.currencyOptions?.value || []"
                option-label="label" option-value="value" :readonly="!session.working.value"
                @update:model-value="session.set('Currency', $event)" />
            </div>
            <div class="col-12 col-sm-6">
              <q-toggle label="Prices are Tax Inclusive" :model-value="session.taxInclusive.value"
                :disable="!session.working.value" @update:model-value="session.set('TaxInclusive', $event ? 'TRUE' : 'FALSE')" />
            </div>
          </div>
        </div>

        <q-input outlined hide-bottom-space type="textarea" rows="2" label="Remarks"
          :model-value="session.record.value.Remarks" :readonly="!session.working.value"
          @update:model-value="session.set('Remarks', $event)" />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import AbstractDate from 'components/abstract/Date.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseFormContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

defineOptions({ name: 'PurchaseDetails' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 1 }
})
const { session, ui, gutterClass, gridClass, isActive } = usePurchaseFormContext(props)
</script>
