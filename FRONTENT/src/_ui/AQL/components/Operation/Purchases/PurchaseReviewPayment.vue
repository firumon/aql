<template>
  <div v-if="isActive && !session.editing && session.confirmOnCreate.value && session.canRecordPayment.value &&
    (session.recordPaymentOnCreate.value || session.isWalkIn.value)" :class="gutterClass">
    <SectionDividerLabel label="Payment" icon="payments" />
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

defineOptions({ name: 'PurchaseReviewPayment' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 4 }
})
const { session, ui, gutterClass, rowDelay, isActive } = usePurchaseFormContext(props)

const lines = computed(() => {
  if (!isActive.value) return []
  return [
    { label: 'Payment Date', value: session.paymentDate.value },
    { label: 'Mode', value: session.paymentMode.value },
    { label: 'Amount', value: session.formatMoney(session.paymentAmount.value) },
    { label: 'Round Off', value: 'Close with Round Off', show: Boolean(session.closeWithRoundOff.value) },
    { label: 'Reference', value: session.paymentReference.value, show: Boolean(session.paymentReference.value) },
    { label: 'Remarks', value: session.paymentRemarks.value, show: Boolean(session.paymentRemarks.value) }
  ].filter(line => line.show !== false)
})
</script>
