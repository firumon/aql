<template>
  <div v-if="internalNotes.trim()" :class="[attrs.class, `q-gutter-y-${attrs.gutter || ui.gutterFallback}`]">
    <SectionDividerLabel :label="title" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="ui.detailGridClass">
        <div class="text-caption text-grey-7">For internal use only. Supplier documents leave these notes out.</div>
        <div :class="ui.flexWrapTextClass" style="white-space: pre-line">{{ internalNotes }}</div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderView } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/View/usePurchaseOrderView'

defineOptions({ name: 'PurchaseOrdersViewInternalNotes', inheritAttrs: false })
defineProps({ title: { type: String, default: 'Internal Notes' } })

const attrs = useAttrs()
const { ui, internalNotes } = usePurchaseOrderView()
</script>
