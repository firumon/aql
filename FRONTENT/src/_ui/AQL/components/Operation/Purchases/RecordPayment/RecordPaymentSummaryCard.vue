<template>
  <div v-if="summary" :class="gutterClass">
    <SectionDividerLabel label="Balance & Prior Payments" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <div class="row items-start justify-between" :class="columnGutterClass">
          <div class="col">
            <div class="text-subtitle2 text-weight-bold">{{ summary.code }}</div>
            <div class="text-caption text-grey-7">{{ summary.supplier }}</div>
          </div>
          <div class="col-auto">
            <q-badge rounded :color="summary.paymentColor">{{ summary.paymentStatus }}</q-badge>
          </div>
        </div>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div class="row" :class="columnGutterClass">
          <div class="col-4">
            <div class="text-caption text-grey-7">Total</div>
            <div class="text-subtitle2 text-weight-medium">{{ summary.total }}</div>
          </div>
          <div class="col-4">
            <div class="text-caption text-grey-7">Paid</div>
            <div class="text-subtitle2 text-weight-medium">{{ summary.paid }}</div>
          </div>
          <div class="col-4">
            <div class="text-caption text-grey-7">Balance Due</div>
            <div class="text-subtitle2 text-weight-bold text-primary">{{ summary.balanceDue }}</div>
          </div>
        </div>
      </q-card-section>
      <template v-if="priorPayments.length">
        <q-separator />
        <q-list separator>
          <q-item v-for="item in priorPayments" :key="item.code" role="none">
            <q-item-section>
              <q-item-label class="text-body2 text-weight-medium" :class="{ 'text-strike text-grey-6': !item.active }">
                {{ item.amount }}
              </q-item-label>
              <q-item-label caption>{{ item.details }}</q-item-label>
            </q-item-section>
            <q-item-section v-if="!item.active || item.canVoid" side>
              <q-item-label v-if="!item.active" class="text-grey-6">{{ item.statusLabel }}</q-item-label>
              <q-btn v-else flat color="negative" label="Cancel" icon="cancel" :disable="saving" @click="openVoidDialog(item)" />
            </q-item-section>
          </q-item>
        </q-list>
      </template>
    </q-card>
    <AqlDialog v-model="voidDialogOpen" persistent title="Cancel Payment" icon="cancel" variant="negative" :subtitle="voidTarget?.code"
      confirm-label="Cancel Payment" confirm-color="negative" cancel-label="Go Back" :show-close="false"
      :disable-confirm="disableVoid" :loading="voidBusy" @confirm="confirmVoidPayment" @cancel="closeVoidDialog">
      <div :class="gutterClass">
        <div v-if="voidTarget" class="text-body2">
          Cancel payment <strong>{{ voidTarget.code }}</strong> ({{ voidTarget.amount }})? The purchase balance will change.
        </div>
        <q-banner v-if="voidError" rounded class="bg-red-1 text-negative" role="alert">{{ voidError }}</q-banner>
      </div>
    </AqlDialog>
  </div>
</template>

<script setup>
import AqlDialog from 'components/shared/AqlDialog.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseRecordPaymentContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseRecordPaymentContext'

const props = defineProps({ gutter: String })

const {
  summary, priorPayments, gutterClass, columnGutterClass, ui, saving,
  voidTarget, voidDialogOpen, voidBusy, voidError, disableVoid, openVoidDialog, closeVoidDialog, confirmVoidPayment
} = usePurchaseRecordPaymentContext(props)
</script>
