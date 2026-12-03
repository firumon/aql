<template>
  <div v-if="isActive" :class="gutterClass">
    <SectionDividerLabel label="Purchase Details" icon="receipt_long" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <div :class="ui.detailGridClass">
          <div v-for="(line, index) in lines" :key="line.label"
            :class="[ui.detailLineClass, ui.detailRowClass]" :style="rowDelay(index)">
            <span :class="ui.detailKeyClass">{{ line.label }}</span>
            <span :class="[ui.detailValClass, ui.flexWrapTextClass]">{{ line.value }}</span>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseFormContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

defineOptions({ name: 'PurchaseReviewDetails' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 4 }
})
const { session, ui, gutterClass, rowDelay, isActive } = usePurchaseFormContext(props)

const lines = computed(() => {
  if (!isActive.value) return []
  return [
    { label: 'Date', value: session.record.value.Date },
    { label: 'Supplier', value: session.source.displaySupplierName(session.record.value) },
    { label: 'Warehouse', value: session.source.warehouseName(session.record.value.WarehouseCode),
      show: Boolean(session.record.value.WarehouseCode) },
    { label: 'Supplier Invoice No.', value: session.record.value.SupplierInvoiceNo,
      show: Boolean(session.record.value.SupplierInvoiceNo) },
    { label: 'Currency', value: session.record.value.Currency || 'Default' },
    { label: 'Tax Pricing', value: session.taxInclusive.value ? 'Tax Inclusive' : 'Tax Exclusive' },
    { label: 'Remarks', value: session.record.value.Remarks, show: Boolean(session.record.value.Remarks) },
    { label: 'Status on Save', value: session.confirmOnCreate.value ? 'Confirmed' : 'Draft', show: Boolean(!session.editing) }
  ].filter(line => line.show !== false)
})
</script>
