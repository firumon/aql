<template>
  <div v-if="purchase" :class="gutterClass">
    <SectionDividerLabel label="Confirm Force Cancel" />
    <q-card v-if="stockLoading || stockLoadError" flat bordered :class="ui.cardClass">
      <q-card-section class="text-body2 text-grey-7">
        {{ stockLoadError || 'Loading stock movements…' }}
      </q-card-section>
    </q-card>
    <q-card v-else-if="!canUse" flat bordered :class="ui.cardClass">
      <q-card-section class="text-body2 text-grey-7">
        This purchase cannot be force-cancelled.
      </q-card-section>
    </q-card>
    <q-card v-else flat bordered :class="ui.cardClass">
      <q-card-section>
        <ToggleItemField v-model="confirmed" :config="confirmationConfig">
          <q-input v-if="confirmed" v-model="comment" required outlined hide-bottom-space type="textarea" rows="2"
            label="Cancellation Comment *" error-message="Cancellation comment is required"
            :disable="saving" :error="!String(comment || '').trim()" />
        </ToggleItemField>
      </q-card-section>
    </q-card>
    <q-banner v-if="gate" rounded class="bg-negative text-white">
      {{ gate }}
    </q-banner>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { resolveFieldComponent } from 'src/_fields/useFieldResolver'
import { usePurchaseForceCancelContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseForceCancelContext'

const props = defineProps({ gutter: String })

const {
  purchase, canUse, confirmed, comment, gate, saving, stockLoading, stockLoadError, gutterClass, ui
} = usePurchaseForceCancelContext(props)

const ToggleItemField = resolveFieldComponent('toggleitem', 'add')
const confirmationConfig = computed(() => ({
  label: 'Confirm cancellation',
  caption: 'Cancel this purchase and its active payments, and deduct any stock already posted.',
  'aria-label': 'Confirm cancellation',
  disable: saving.value
}))
</script>
