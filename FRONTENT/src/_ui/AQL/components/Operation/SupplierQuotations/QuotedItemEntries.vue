<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Quoted Items" />
    <AqlInlineSkuPicker v-if="!linked" type="number" label="Qty" :class="ui.cardClass" :value="1"
      :dense="false" :model-value="skuQuantities" @update:model-value="setSkuQuantities" />
    <q-card v-if="linked || lines.length" flat bordered :class="ui.cardClass">
      <q-card-section v-if="!lines.length" :class="ui.emptyCaptionClass">This RFQ has no items.</q-card-section>
      <q-list v-else separator>
        <q-item v-for="line in lines" :key="line.Code">
          <q-item-section :class="gutterClass">
            <q-item class="q-px-none" role="none">
              <q-item-section top>
                <q-item-label class="text-subtitle2 text-weight-bold">{{ line.primary || line.SKU }}</q-item-label>
                <q-item-label v-if="line.primary && line.primary !== line.SKU" caption>{{ line.SKU }}</q-item-label>
                <q-item-label v-if="line.Description" caption>{{ line.Description }}</q-item-label>
              </q-item-section>
              <q-item-section side top class="text-right">
                <q-item-label v-if="linked">Requested {{ line.Quantity }} {{ line.UOM }}</q-item-label>
                <q-item-label v-if="line.lineAmount !== null" caption>Line total {{ money(line.lineAmount) }}</q-item-label>
              </q-item-section>
            </q-item>
            <div class="row" :class="columnGutterClass">
              <div class="col-4">
                <q-input outlined hide-bottom-space type="number" min="0" step="any" label="Quantity" :model-value="line.draft.Quantity"
                  @update:model-value="setLine(line, 'Quantity', $event)" />
              </div>
              <div class="col-4">
                <q-input outlined hide-bottom-space inputmode="decimal" label="MOQ"
                  :model-value="line.draft.MOQ" :error="Boolean(line.moqError)" :error-message="line.moqError"
                  @update:model-value="setLine(line, 'MOQ', $event)" />
              </div>
              <div class="col-4">
                <q-input outlined hide-bottom-space type="number" min="0" step="any" label="Net Rate" :model-value="line.draft.Rate"
                  @update:model-value="setLine(line, 'Rate', $event)" />
              </div>
            </div>
            <div v-if="linked" class="row" :class="columnGutterClass">
              <div class="col-6">
                <q-select outlined hide-bottom-space label="Quality Fulfillment" :options="itemOptions.QualityFulfillment"
                  :model-value="line.draft.QualityFulfillment" @update:model-value="setLine(line, 'QualityFulfillment', $event)" />
              </div>
              <div class="col-6">
                <q-select outlined hide-bottom-space label="Delivery Fulfillment" :options="itemOptions.DeliveryFulfillment"
                  :model-value="line.draft.DeliveryFulfillment" @update:model-value="setLine(line, 'DeliveryFulfillment', $event)" />
              </div>
            </div>
            <div v-if="itemHeaders.includes('SupplierItemCode') || itemHeaders.includes('TaxCode')" class="row" :class="columnGutterClass">
              <div v-if="itemHeaders.includes('SupplierItemCode')" :class="itemHeaders.includes('TaxCode') ? 'col-8' : 'col-12'">
                <q-input outlined hide-bottom-space label="Supplier Item Code" :model-value="line.draft.SupplierItemCode"
                  @update:model-value="setLine(line, 'SupplierItemCode', $event)" />
              </div>
              <div v-if="itemHeaders.includes('TaxCode')" :class="itemHeaders.includes('SupplierItemCode') ? 'col-4' : 'col-12'">
                <q-select outlined clearable emit-value map-options hide-bottom-space label="Tax Code" option-value="code" option-label="name"
                  :options="taxOptions" :model-value="line.draft.TaxCode || null" @update:model-value="setLine(line, 'TaxCode', $event)" />
              </div>
            </div>
            <q-input outlined hide-bottom-space label="Description" type="textarea" rows="2" :model-value="line.draft.Description"
              @update:model-value="setLine(line, 'Description', $event)" />
            <q-input outlined hide-bottom-space label="Remarks" type="textarea" rows="2" :model-value="line.draft.Remarks"
              @update:model-value="setLine(line, 'Remarks', $event)" />
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AqlInlineSkuPicker from 'components/shared/AqlInlineSkuPicker.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationCaptureContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

defineOptions({ name: 'SupplierQuotationsQuotedItemEntries', inheritAttrs: false })
const props = defineProps({ step: [Number, String], gutter: String })
const {
  ui, visible, gutterClass, linked, lines, itemHeaders, itemOptions, taxOptions, skuQuantities, setSkuQuantities, setLine, money
} = useQuotationCaptureContext(props)
const columnGutterClass = computed(() => 'q-col-gutter-x-' + (props.gutter || ui.gutterFallback))
</script>
