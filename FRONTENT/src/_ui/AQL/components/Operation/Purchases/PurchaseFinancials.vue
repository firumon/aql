<template>
  <div v-if="isActive" :class="gutterClass">
    <SectionDividerLabel label="Financials & Totals" icon="calculate" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-input outlined hide-bottom-space type="number" label="Header Discount (Optional)"
          :model-value="session.record.value.DiscountAmount" :min="0" :readonly="!session.working.value"
          @update:model-value="session.set('DiscountAmount', Number($event))" />
        <div class="text-weight-medium">Extra Charges</div>
        <div>
          <div class="row" :class="gridClass">
            <div class="col-6">
              <q-input outlined hide-bottom-space type="number" label="Freight"
                :model-value="session.extraChargesBreakup.value.freight" :min="0" :readonly="!session.working.value"
                @update:model-value="session.setExtraCharge('freight', $event)" />
            </div>
            <div class="col-6">
              <q-input outlined hide-bottom-space type="number" label="Commission"
                :model-value="session.extraChargesBreakup.value.commission" :min="0" :readonly="!session.working.value"
                @update:model-value="session.setExtraCharge('commission', $event)" />
            </div>
            <div class="col-6">
              <q-input outlined hide-bottom-space type="number" label="Handling"
                :model-value="session.extraChargesBreakup.value.handling" :min="0" :readonly="!session.working.value"
                @update:model-value="session.setExtraCharge('handling', $event)" />
            </div>
            <div class="col-6">
              <q-input outlined hide-bottom-space type="number" label="Other Charges"
                :model-value="session.extraChargesBreakup.value.other" :min="0" :readonly="!session.working.value"
                @update:model-value="session.setExtraCharge('other', $event)" />
            </div>
          </div>
        </div>

        <q-separator />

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

defineOptions({ name: 'PurchaseFinancials' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 2 }
})
const { session, ui, gutterClass, gridClass, rowDelay, isActive } = usePurchaseFormContext(props)

const lines = computed(() => {
  if (!isActive.value) return []
  return [
    { label: 'Subtotal', value: session.formatMoney(session.totals.value.SubtotalAmount) },
    { label: 'Taxable Amount', value: session.formatMoney(session.totals.value.TotalTaxableAmount) },
    { label: 'Tax', value: session.formatMoney(session.totals.value.TaxAmount) },
    { label: 'Header Discount', value: `-${session.formatMoney(session.record.value.DiscountAmount || 0)}` },
    { label: 'Extra Charges', value: session.formatMoney(session.totals.value.ExtraCharges) },
    { label: 'Total Amount', value: session.formatMoney(session.totals.value.totalAmount), emphasis: true }
  ]
})
</script>
