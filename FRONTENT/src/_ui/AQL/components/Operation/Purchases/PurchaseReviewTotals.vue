<template>
  <div v-if="isActive" :class="gutterClass">
    <SectionDividerLabel label="Totals" icon="calculate" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <div :class="ui.detailGridClass">
          <div v-for="(line, index) in lines" :key="line.label"
            :class="[ui.detailLineClass, ui.detailRowClass, line.emphasis && 'text-subtitle1 text-weight-bold']" :style="rowDelay(index)">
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

defineOptions({ name: 'PurchaseReviewTotals' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 4 }
})
const { session, ui, gutterClass, rowDelay, isActive } = usePurchaseFormContext(props)

const lines = computed(() => {
  if (!isActive.value) return []
  return [
    { label: 'Subtotal', value: session.formatMoney(session.totals.value.SubtotalAmount) },
    { label: 'Taxable Amount', value: session.formatMoney(session.totals.value.TotalTaxableAmount) },
    { label: 'Tax', value: session.formatMoney(session.totals.value.TaxAmount) },
    { label: 'Header Discount', value: `-${session.formatMoney(session.record.value.DiscountAmount)}`,
      show: Boolean(Number(session.record.value.DiscountAmount) > 0) },
    { label: 'Extra Charges', value: session.formatMoney(session.totals.value.ExtraCharges),
      show: Boolean(session.totals.value.ExtraCharges > 0) },
    { label: 'Total Amount', value: session.formatMoney(session.totals.value.totalAmount), emphasis: true }
  ].filter(line => line.show !== false)
})
</script>
