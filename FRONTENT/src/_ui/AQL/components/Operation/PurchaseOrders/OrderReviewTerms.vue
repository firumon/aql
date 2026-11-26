<template>
  <div v-if="visible && form.agreedTerms.length" :class="gutterClass">
    <SectionDividerLabel label="Agreed Terms" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="ui.detailGridClass">
        <div v-for="term in form.agreedTerms" :key="term.column" :class="ui.detailLineClass">
          <span :class="ui.detailKeyClass">{{ term.name }}</span>
          <div v-if="term.type === 'fixed'" class="row q-gutter-sm justify-end" :class="ui.detailValClass">
            <q-chip v-for="option in term.selected" :key="option" outline class="q-mr-none q-mb-none" :label="option" />
          </div>
          <div v-else :class="[ui.detailValClass, ui.flexWrapTextClass]">
            <div v-if="term.answer?.value != null">{{ term.answer.value }}</div>
            <div v-if="term.answer?.note" class="text-caption" style="white-space: pre-line">{{ term.answer.note }}</div>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersOrderReviewTerms', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass } = usePurchaseOrderFormContext(props)
</script>
