<template>
  <div v-if="rfqProgress.length" :class="attrs.class">
    <DualDistributionBars
      title="RFQ Quotation Progress"
      :items="rfqProgress"
      :series="rfqProgressSeries"
      layout="inline"
      :card-class="ui.cardClass"
      :row-stagger-ms="ui.rowStaggerMs"
    />
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import DualDistributionBars from 'components/sections/DualDistributionBars.vue'
import { useQuotationIndexContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationIndexContext'

defineOptions({ name: 'SupplierQuotationsIndexRFQQuotationProgress', inheritAttrs: false })
const attrs = useAttrs()
const { rfqProgress, rfqProgressSeries, ui } = useQuotationIndexContext()
</script>
