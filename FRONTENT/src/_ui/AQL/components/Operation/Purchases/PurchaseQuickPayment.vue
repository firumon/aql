<template>
  <div v-if="isActive && !session.editing && session.confirmOnCreate.value && session.canRecordPayment.value"
    :class="gutterClass">
    <SectionDividerLabel label="Payment" icon="payments" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <template v-if="!session.isWalkIn.value">
          <q-toggle label="Record Payment now" :model-value="session.recordPaymentOnCreate.value"
            :disable="!session.working.value" @update:model-value="session.recordPaymentOnCreate.value = $event" />
          <div class="text-caption text-grey-7">
            <template v-if="session.recordPaymentOnCreate.value">
              A payment entry will be recorded immediately against this purchase.
            </template>
            <template v-else>
              Purchase will be saved as Unpaid. You can record payment later.
            </template>
          </div>
        </template>
        <q-banner v-else rounded class="bg-amber-1 text-amber-10">
          Walk-in purchase requires full payment now (within round-off tolerance of {{ session.formatMoney(session.roundOffTolerance.value) }}).
        </q-banner>

        <template v-if="session.recordPaymentOnCreate.value || session.isWalkIn.value">
          <div>
            <div class="row" :class="gridClass">
              <div class="col-12 col-sm-4">
                <AbstractDate outlined hide-bottom-space label="Payment Date *" :model-value="session.paymentDate.value"
                  :readonly="!session.working.value" @update:model-value="session.paymentDate.value = $event" />
              </div>
              <div class="col-12 col-sm-4">
                <q-select outlined hide-bottom-space label="Payment Mode *" :model-value="session.paymentMode.value"
                  :options="['Cash', 'Cheque', 'Bank Transfer', 'Card', 'Other']" :readonly="!session.working.value"
                  @update:model-value="session.paymentMode.value = $event" />
              </div>
              <div class="col-12 col-sm-4">
                <q-input outlined hide-bottom-space type="number" label="Amount *" :model-value="session.paymentAmount.value"
                  :min="0.01" :readonly="!session.working.value"
                  @update:model-value="session.setPaymentAmount" />
              </div>
            </div>
          </div>

          <q-toggle v-if="session.paymentEval.value.canCloseWithRoundOff" label="Close payment with Round Off"
            :model-value="session.closeWithRoundOff.value" :disable="!session.working.value"
            @update:model-value="session.closeWithRoundOff.value = $event" />

          <div>
            <div class="row" :class="gridClass">
              <div class="col-12 col-sm-6">
                <q-input outlined hide-bottom-space label="Reference (Optional)" :model-value="session.paymentReference.value"
                  :readonly="!session.working.value" @update:model-value="session.paymentReference.value = $event" />
              </div>
              <div class="col-12 col-sm-6">
                <q-input outlined hide-bottom-space label="Payment Remarks (Optional)"
                  :model-value="session.paymentRemarks.value" :readonly="!session.working.value"
                  @update:model-value="session.paymentRemarks.value = $event" />
              </div>
            </div>
          </div>
        </template>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import AbstractDate from 'components/abstract/Date.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseFormContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

defineOptions({ name: 'PurchaseQuickPayment' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 3 }
})
const { session, ui, gutterClass, gridClass, isActive } = usePurchaseFormContext(props)
</script>
