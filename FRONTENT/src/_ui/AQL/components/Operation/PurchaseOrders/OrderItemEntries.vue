<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Order Items" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="form.errors.Items" class="text-negative">{{ form.errors.Items }}</q-card-section>
      <q-list v-else separator>
        <q-item v-for="line in form.itemRows" :key="line.key">
          <q-item-section :class="gutterClass">
            <q-item class="q-px-none" role="none">
              <q-item-section top :class="ui.flexWrapTextClass">
                <q-item-label class="text-subtitle2 text-weight-bold">{{ line.name }}</q-item-label>
                <q-item-label caption>{{ line.row.SKU }} · {{ line.row.UOM }}</q-item-label>
                <q-item-label v-if="line.row.SupplierItemCode" caption>Supplier Item {{ line.row.SupplierItemCode }}</q-item-label>
              </q-item-section>
              <q-item-section side top class="text-right">
                <q-item-label>{{ line.row.Quantity }} {{ line.row.UOM }}</q-item-label>
                <q-item-label caption>Rate {{ line.rate }}</q-item-label>
                <q-item-label caption>Line total {{ line.total }}</q-item-label>
              </q-item-section>
            </q-item>
            <div v-if="line.error" class="text-negative text-caption" role="alert">{{ line.error }}</div>
            <div class="row" :class="columnGutterClass">
              <div class="col-4">
                <q-input outlined hide-bottom-space type="number" min="0" step="any" label="Quantity"
                  :model-value="line.row.Quantity" :error="Boolean(line.quantityError)" :error-message="line.quantityError"
                  @update:model-value="form.setLine(line, 'Quantity', $event)" />
              </div>
              <div class="col-8">
                <q-select outlined clearable emit-value map-options hide-bottom-space label="Tax Code"
                  option-value="code" option-label="name" :options="form.taxOptions" :model-value="line.row.TaxCode || null"
                  @update:model-value="form.setLine(line, 'TaxCode', $event)" />
              </div>
            </div>
            <q-input outlined hide-bottom-space type="textarea" rows="2" label="Description" :model-value="line.row.Description"
              @update:model-value="form.setLine(line, 'Description', $event)" />
            <q-input outlined hide-bottom-space type="textarea" rows="2" label="Remarks" :model-value="line.row.Remarks"
              @update:model-value="form.setLine(line, 'Remarks', $event)" />
            <div class="row justify-end">
              <q-btn flat no-caps color="negative" icon="delete_outline" label="Remove Item" :disable="form.itemRows.length === 1"
                @click="form.removeLine(line)" />
            </div>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersOrderItemEntries', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass, columnGutterClass } = usePurchaseOrderFormContext(props)
</script>
