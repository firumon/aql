<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Quotation Summary" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <div :class="ui.detailGridClass">
          <div v-for="entry in [...summary, ...fulfillments, ...totals]" :key="entry.label" :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">{{ entry.label }}</span>
            <span :class="ui.detailValClass">{{ entry.value || '—' }}</span>
          </div>
          <div v-for="entry in requirements" :key="entry.column" :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">{{ entry.name }}</span>
            <span :class="ui.detailValClass">
              {{ answerLabel(entry.column) }}
              <template v-if="answers[entry.column]?.note"> · {{ answers[entry.column].note }}</template>
            </span>
          </div>
        </div>
      </q-card-section>
    </q-card>

    <SectionDividerLabel label="Quoted Items" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-class="bg-transparent" empty-text="No quoted items." :item-key="item => item.Code || item.RFQItemCode || item.SKU"
        :items="quoted" :item-bordered="false" :gutter="false" :paginate="false">
        <template #item="{ item }">
          <q-item-section>
            <q-item-label>{{ item.Description || item.SKU }}</q-item-label>
            <q-item-label caption>
              {{ item.SKU }} · Qty {{ item.Quantity }} {{ item.UOM }} · MOQ {{ item.MOQ }} · Net rate {{ money(item.Rate) }}
            </q-item-label>
            <q-item-label v-if="linked" caption>
              Quality {{ item.QualityFulfillment || '—' }} · Delivery {{ item.DeliveryFulfillment || '—' }}
            </q-item-label>
            <q-item-label v-if="item.Remarks" caption>{{ item.Remarks }}</q-item-label>
          </q-item-section>
        </template>
      </AppList>
    </q-card>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationCaptureContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

defineOptions({ name: 'SupplierQuotationsQuotationReview', inheritAttrs: false })
const props = defineProps({ step: [Number, String], gutter: String })
const {
  ui, visible, gutterClass, linked, summary, quoted, money, totals, fulfillments, requirements, answers, answerLabel
} = useQuotationCaptureContext(props)
</script>
