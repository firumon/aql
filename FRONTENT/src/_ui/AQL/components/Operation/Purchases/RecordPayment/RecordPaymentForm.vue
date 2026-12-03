<template>
  <div v-if="purchase" :class="gutterClass">
    <SectionDividerLabel label="Payment Details" />
    <q-card v-if="!canRecordNewPayment" flat bordered :class="ui.cardClass">
      <q-card-section class="text-body2 text-grey-7">
        {{ isPaid ? 'This purchase is paid in full.' : 'You cannot record a new payment for this purchase.' }}
      </q-card-section>
    </q-card>
    <q-card v-else flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <div>
          <div class="row" :class="gridClass">
            <div class="col-6">
              <AbstractDate v-model="date" label="Date *" outlined hide-bottom-space :disable="saving" />
            </div>
            <div class="col-6">
              <q-input v-model.number="amount" type="number" label="Amount *" outlined hide-bottom-space min="0" step="0.01"
                :disable="saving" :error="Number(amount || 0) <= 0 || !evaluation.valid"
                :error-message="Number(amount || 0) <= 0 ? 'Enter an amount > 0' : evaluation.message" />
            </div>
          </div>
        </div>
        <div>
          <div class="row" :class="gridClass">
            <div class="col-6">
              <q-select v-model="mode" :options="modeOptions" label="Mode *" outlined hide-bottom-space :disable="saving" />
            </div>
            <div class="col-6">
              <q-input v-model="reference" label="Reference" outlined hide-bottom-space :disable="saving" />
            </div>
          </div>
        </div>
        <q-input v-model="remarks" type="textarea" rows="2" label="Remarks" outlined hide-bottom-space :disable="saving" />
        <q-toggle v-if="evaluation.canCloseWithRoundOff" v-model="closeWithRoundOff" label="Close payment with Round Off"
          :disable="saving" />
        <div v-if="evaluation.roundOffAmount !== 0 && evaluation.valid" class="text-caption text-grey-7">
          Round-off adjustment: {{ evaluation.roundOffAmount }}
        </div>
      </q-card-section>
    </q-card>
    <q-banner v-if="gate" rounded class="bg-negative text-white">
      {{ gate }}
    </q-banner>
  </div>
</template>

<script setup>
import AbstractDate from 'components/abstract/Date.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseRecordPaymentContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseRecordPaymentContext'

const props = defineProps({ gutter: String })

const {
  purchase, canRecordNewPayment, isPaid, date, amount, mode, modeOptions, reference, remarks,
  closeWithRoundOff, evaluation, gate, saving, gutterClass, gridClass, ui
} = usePurchaseRecordPaymentContext(props)
</script>
