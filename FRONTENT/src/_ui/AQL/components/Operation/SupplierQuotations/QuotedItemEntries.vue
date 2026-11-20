<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Quoted Items" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="!lines.length" :class="ui.emptyCaptionClass">This RFQ has no items.</q-card-section>
      <q-list v-else separator>
        <q-item v-for="line in lines" :key="line.Code">
          <q-item-section :class="gutterClass">
            <div class="text-weight-medium">{{ line.primary || line.SKU }}</div>
            <div class="text-caption">{{ line.SKU }} · Requested {{ line.Quantity }} {{ line.UOM }}</div>
            <div v-if="line.Description" class="text-caption">{{ line.Description }}</div>
            <div class="row" :class="gridClass">
              <div class="col-6 col-sm-4">
                <q-input outlined hide-bottom-space type="number" min="0" step="any" label="Quantity" :model-value="line.draft.Quantity"
                  @update:model-value="setLine(line, 'Quantity', $event)" />
              </div>
              <div class="col-6 col-sm-4">
                <q-input outlined hide-bottom-space inputmode="decimal" label="MOQ"
                  :model-value="line.draft.MOQ" :error="Boolean(line.moqError)" :error-message="line.moqError"
                  @update:model-value="setLine(line, 'MOQ', $event)" />
              </div>
              <div class="col-12 col-sm-4">
                <q-input outlined hide-bottom-space type="number" min="0" step="any" label="Net Rate" :model-value="line.draft.Rate"
                  @update:model-value="setLine(line, 'Rate', $event)" />
              </div>
            </div>
            <q-input outlined hide-bottom-space label="Description" :model-value="line.draft.Description"
              @update:model-value="setLine(line, 'Description', $event)" />
            <q-select outlined hide-bottom-space label="Quality Fulfillment" :options="itemOptions.QualityFulfillment"
              :model-value="line.draft.QualityFulfillment" @update:model-value="setLine(line, 'QualityFulfillment', $event)" />
            <q-select outlined hide-bottom-space label="Delivery Fulfillment" :options="itemOptions.DeliveryFulfillment"
              :model-value="line.draft.DeliveryFulfillment" @update:model-value="setLine(line, 'DeliveryFulfillment', $event)" />
            <q-input outlined hide-bottom-space label="Remarks" type="textarea" rows="2" :model-value="line.draft.Remarks"
              @update:model-value="setLine(line, 'Remarks', $event)" />
            <div v-if="line.lineAmount !== null">Line total {{ money(line.lineAmount) }}</div>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationCaptureContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

defineOptions({ name: 'SupplierQuotationsQuotedItemEntries', inheritAttrs: false })
const props = defineProps({ step: [Number, String], gutter: String })
const { ui, visible, gutterClass, gridClass, lines, itemOptions, setLine, money } = useQuotationCaptureContext(props)
</script>
