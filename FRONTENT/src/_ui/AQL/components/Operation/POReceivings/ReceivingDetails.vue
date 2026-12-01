<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Receiving Details" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-banner v-if="!orderReadable" rounded class="bg-orange-1">You need read access to purchase orders.</q-banner>
        <q-select v-else-if="!editing" outlined emit-value map-options clearable hide-bottom-space label="Purchase Order"
          :options="options" :model-value="record.PurchaseOrderCode || null" :error="Boolean(errors.header.PurchaseOrderCode)"
          :error-message="errors.header.PurchaseOrderCode" @update:model-value="set('PurchaseOrderCode', $event || '')">
          <template #option="scope">
            <q-item v-bind="scope.itemProps">
              <q-item-section class="overflow-hidden">
                <q-item-label class="ellipsis">{{ scope.opt.label }}</q-item-label>
              </q-item-section>
              <q-item-section side class="q-pl-sm">
                <q-badge rounded :color="scope.opt.progressColor" :label="scope.opt.progressLabel" />
              </q-item-section>
            </q-item>
          </template>
        </q-select>
        <div v-if="record.PurchaseOrderCode" :class="ui.detailGridClass">
          <div v-for="entry in details" :key="entry.label" :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">{{ entry.label }}</span>
            <span :class="ui.detailValClass">{{ entry.value || '—' }}</span>
          </div>
          <div v-if="progress.label" :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">PO Progress</span>
            <span :class="ui.detailValClass"><q-badge rounded :color="progress.color" :label="progress.label" /></span>
          </div>
        </div>
        <DateField header="Date" :record="record" :model-value="record.Date" :config="dateConfig"
          @update:model-value="set('Date', $event)" />
        <TextField v-if="headers.has('SupplierReference')" header="SupplierReference" :record="record"
          :model-value="record.SupplierReference" :config="referenceConfig" @update:model-value="set('SupplierReference', $event)" />
        <TextareaField v-if="headers.has('Remarks')" header="Remarks" :record="record" :model-value="record.Remarks"
          :config="remarksConfig" @update:model-value="set('Remarks', $event)" />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useReceivingFormContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingFormContext'

const props = defineProps({ step: Number, gutter: String })
const {
  ui, visible, gutterClass, orderReadable, editing, options, record, headers, errors, details, progress, set, input
} = useReceivingFormContext(props)
const DateField = input('date')
const TextField = input('text')
const TextareaField = input('textarea')
const dateConfig = computed(() => ({
  label: 'Receiving Date', hideBottomSpace: true, error: Boolean(errors.value.header.Date), errorMessage: errors.value.header.Date
}))
const referenceConfig = { label: 'Supplier Reference', hideBottomSpace: true }
const remarksConfig = { label: 'Remarks', rows: 2, hideBottomSpace: true }
</script>
