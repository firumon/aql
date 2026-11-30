<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel :label="form.quoteRows.length && !form.editing ? 'Supplier & Available Quotations' : 'Supplier'" />
    <q-card flat bordered :class="ui.cardClass">
      <template v-if="form.editing">
        <q-card-section :class="ui.detailGridClass">
          <div :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">Supplier</span>
            <span :class="ui.detailValClass">{{ form.supplierName }}</span>
          </div>
          <div v-if="form.canReadQuotes && !form.direct" :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">Linked Quotations</span>
            <div class="row q-gutter-sm justify-end" :class="ui.detailValClass">
              <q-chip v-for="code in form.quotationCodes" :key="code" outline class="q-mr-none q-mb-none" :label="code" />
            </div>
          </div>
          <div v-if="!form.direct" :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">Currency</span>
            <span :class="ui.detailValClass">{{ form.record.Currency }}</span>
          </div>
        </q-card-section>
      </template>
      <template v-else>
        <q-card-section :class="gutterClass">
          <q-select outlined emit-value map-options hide-bottom-space label="Supplier" :model-value="form.record.SupplierCode"
            :options="form.suppliers" :error="Boolean(form.stepOneErrors.SupplierCode)" :error-message="form.stepOneErrors.SupplierCode"
            @blur="form.touched.add('SupplierCode')" @update:model-value="form.set('SupplierCode', $event)" />
        </q-card-section>
        <AppList v-if="form.quoteRows.length" separator item-key="code" selectable="left" label="label" caption="caption"
          item-class="bg-transparent" :item-bordered="false" :paginate="false" :items="form.quoteRows"
          :layout="['label', 'caption']" :meta="['currency']" :meta-layout="['chip']" :chip-outline="true">
          <template #checkbox="{ item }">
            <q-checkbox :model-value="item.checked" :disable="item.disabled" :aria-label="item.label"
              @update:model-value="form.toggleQuote(item, $event)" @click.stop />
          </template>
        </AppList>
      </template>
    </q-card>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersOrderQuotations', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass } = usePurchaseOrderFormContext(props)
</script>
