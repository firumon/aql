<template>
  <div v-if="terms.length" :class="[attrs.class, `q-gutter-y-${attrs.gutter || ui.gutterFallback}`]">
    <SectionDividerLabel :label="title" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="ui.detailGridClass">
        <div v-for="(term, index) in terms" :key="term.column" class="items-center"
          :class="[ui.detailLineClass, ui.detailRowClass]" :style="rowDelay(index)">
          <span :class="ui.detailKeyClass">{{ term.label }}</span>
          <div v-if="term.type === 'fixed'" class="row items-center justify-end" :class="[ui.detailValClass, ui.flexWrapTextClass]">
            <q-chip v-for="option in term.options" :key="option" outline color="grey-7" :label="option" />
          </div>
          <div v-else :class="[ui.detailValClass, ui.flexWrapTextClass]">
            <div v-if="term.value != null">{{ term.value }}</div>
            <div v-if="term.note" class="text-caption" style="white-space: pre-line">{{ term.note }}</div>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderView } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/View/usePurchaseOrderView'

defineOptions({ name: 'PurchaseOrdersViewOrderRequirements', inheritAttrs: false })
defineProps({ title: { type: String, default: 'Agreed Terms' } })

const attrs = useAttrs()
const { ui, rowDelay, terms } = usePurchaseOrderView()
</script>
