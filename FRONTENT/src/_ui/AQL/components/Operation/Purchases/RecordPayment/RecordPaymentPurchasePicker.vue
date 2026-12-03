<template>
  <div v-if="!bound" :class="gutterClass">
    <SectionDividerLabel label="Purchase" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <q-select :model-value="code" :options="choices" label="Select Purchase" outlined emit-value map-options clearable
          :disable="saving" @update:model-value="select" />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseRecordPaymentContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseRecordPaymentContext'

const props = defineProps({ gutter: String })

const { bound, code, choices, saving, select, gutterClass, ui } = usePurchaseRecordPaymentContext(props)
</script>
