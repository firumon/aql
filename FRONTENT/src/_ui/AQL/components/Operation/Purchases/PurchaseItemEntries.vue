<template>
  <div v-if="isActive" :class="gutterClass">
    <SectionDividerLabel label="Purchase Items" icon="inventory_2" />
    <AqlInlineSkuPicker class="bg-transparent" type="number" label="Qty" :item-class="'bg-transparent'" :dense="false"
      :filter-dense="false" :model-value="Object.fromEntries(session.items.value.map((r) => [r.SKU, r.Quantity]))" :value="1"
      :disable="!session.working.value" @update:model-value="session.addOrSyncSkus($event)" />
    <q-card v-if="session.items.value.length" flat bordered :class="ui.cardClass">
      <q-list separator>
        <q-item v-for="(line, idx) in session.items.value" :key="session.itemKey(line)">
          <q-item-section :class="gutterClass">
            <q-item class="q-px-none" role="none">
              <q-item-section top :class="ui.flexWrapTextClass">
                <q-item-label class="text-subtitle2 text-weight-bold">{{ session.source.skuName(line.SKU) }}</q-item-label>
                <q-item-label caption>
                  {{ line.SKU }}<span v-if="session.skuUom(line.SKU)"> · {{ session.skuUom(line.SKU) }}</span>
                </q-item-label>
              </q-item-section>
              <q-item-section side top class="text-right">
                <q-item-label class="text-subtitle2 text-weight-bold">{{ session.formatMoney(line.LineTotal || 0) }}</q-item-label>
                <q-item-label caption>Tax: {{ session.formatMoney(line.TaxAmount || 0) }}</q-item-label>
              </q-item-section>
            </q-item>

            <div>
              <div class="row" :class="gridClass">
                <div class="col-6 col-sm-3">
                  <q-input outlined hide-bottom-space type="number" label="Quantity" :model-value="line.Quantity" :min="0.01"
                    :readonly="!session.working.value"
                    @update:model-value="session.setItemField(idx, 'Quantity', Number($event))" />
                </div>
                <div class="col-6 col-sm-3">
                  <q-input outlined hide-bottom-space type="number" label="Rate" :model-value="line.Rate" :min="0"
                    :readonly="!session.working.value" @update:model-value="session.setItemField(idx, 'Rate', Number($event))" />
                </div>
                <div class="col-6 col-sm-3">
                  <q-input outlined hide-bottom-space type="number" label="Discount" :model-value="line.DiscountAmount"
                    :min="0" :readonly="!session.working.value"
                    @update:model-value="session.setItemField(idx, 'DiscountAmount', Number($event))" />
                </div>
                <div class="col-6 col-sm-3">
                  <q-select outlined hide-bottom-space clearable emit-value map-options label="Tax" :model-value="line.TaxCode"
                    :options="session.source.taxOptions?.value || []" option-label="label" option-value="value"
                    :readonly="!session.working.value" @update:model-value="session.setItemField(idx, 'TaxCode', $event)" />
                </div>
              </div>
            </div>

            <q-input outlined hide-bottom-space label="Item Remarks (Optional)" :model-value="line.Remarks"
              :readonly="!session.working.value" @update:model-value="session.setItemField(idx, 'Remarks', $event)" />
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

<script setup>
import AqlInlineSkuPicker from 'components/shared/AqlInlineSkuPicker.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseFormContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

defineOptions({ name: 'PurchaseItemEntries' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 2 }
})
const { session, ui, gutterClass, gridClass, isActive } = usePurchaseFormContext(props)
</script>
