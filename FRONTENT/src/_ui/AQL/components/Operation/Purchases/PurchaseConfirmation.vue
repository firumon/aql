<template>
  <div v-if="isActive && !session.editing" :class="gutterClass">
    <SectionDividerLabel label="Confirmation" icon="verified" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-toggle v-if="session.canConfirm.value" label="Mark as Confirmed" :model-value="session.confirmOnCreate.value"
          :disable="!session.working.value" @update:model-value="session.confirmOnCreate.value = $event" />
        <div class="text-caption text-grey-7">
          <template v-if="session.confirmOnCreate.value">
            Purchase will be saved as Confirmed. You can post stock and record payment right away.
          </template>
          <template v-else>
            Purchase will be saved as Draft. Stock and payment cannot be posted until confirmed.
          </template>
        </div>

        <q-banner v-if="session.walkInPaymentWarning.value" rounded class="bg-amber-1 text-amber-10" role="alert">
          {{ session.walkInPaymentWarning.value }}
        </q-banner>
        <q-input v-if="session.confirmOnCreate.value" outlined type="textarea" rows="2" label="Confirmation Comment (Optional)"
          :model-value="session.confirmationComment.value" :readonly="!session.working.value"
          @update:model-value="session.confirmationComment.value = $event" />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseFormContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

defineOptions({ name: 'PurchaseConfirmation' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 3 }
})
const { session, ui, gutterClass, isActive } = usePurchaseFormContext(props)
</script>
