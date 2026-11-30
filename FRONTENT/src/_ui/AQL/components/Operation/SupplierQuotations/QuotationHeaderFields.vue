<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Quotation Details" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <q-select v-if="canReadRFQs" outlined clearable emit-value map-options hide-bottom-space label="RFQ"
          option-value="Code" option-label="Code" :options="rfqs" :disable="editing"
          :model-value="record.RFQCode || null" @update:model-value="set('RFQCode', $event)" />
        <q-select v-if="linked" outlined emit-value map-options hide-bottom-space label="Supplier" option-value="Code"
          :option-label="row => row?.$supplier?.Name || row?.SupplierCode || row?.Code || ''"
          :options="suppliers" :disable="editing" :model-value="record.RFQSupplierCode"
          :display-value="editing ? supplierName : undefined"
          @update:model-value="set('RFQSupplierCode', $event)" />
        <q-select v-else outlined emit-value map-options hide-bottom-space label="Supplier"
          :options="masterSuppliers" :disable="editing" :model-value="record.SupplierCode"
          :display-value="editing ? supplierName : undefined" @update:model-value="set('SupplierCode', $event)" />
        <q-input outlined stack-label hide-bottom-space label="Date" type="date" :model-value="dayValue('Date')"
          @update:model-value="set('Date', $event)" />
        <div class="row" :class="gridClass+' '+gutterClass">
          <div class="col-3">
            <q-input outlined stack-label hide-bottom-space label="Validity Days" type="number" step="1" :model-value="days"
              @update:model-value="setDays" />
          </div>
          <div class="col-9">
            <q-input outlined stack-label hide-bottom-space label="Valid Until Date" type="date" :model-value="dayValue('ValidUntilDate')"
              @update:model-value="set('ValidUntilDate', $event)" />
          </div>
        </div>
        <q-input outlined hide-bottom-space label="Supplier Quotation Reference" :model-value="record.SupplierQuotationReference"
          @update:model-value="set('SupplierQuotationReference', $event)" />
        <q-select outlined emit-value map-options hide-bottom-space label="Currency" option-value="code" option-label="code"
          :options="currencies" :model-value="record.Currency" @update:model-value="set('Currency', $event)" />
        <q-select outlined hide-bottom-space label="Partial Quoting" :options="partialQuotingOptions"
          :model-value="record.PartialQuoting || 'No'" @update:model-value="set('PartialQuoting', $event)" />
        <q-input outlined hide-bottom-space label="Remarks" type="textarea" rows="2" :model-value="record.Remarks"
          @update:model-value="set('Remarks', $event)" />
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationCaptureContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

defineOptions({ name: 'SupplierQuotationsQuotationHeaderFields', inheritAttrs: false })
const props = defineProps({ step: [Number, String], gutter: String })
const partialQuotingOptions = Object.freeze(['No', 'Yes'])
const {
  ui, visible, gutterClass, gridClass, record, editing, linked, canReadRFQs, supplierName, rfqs,
  suppliers, masterSuppliers, currencies, dayValue, days, set, setDays
} = useQuotationCaptureContext(props)
</script>
