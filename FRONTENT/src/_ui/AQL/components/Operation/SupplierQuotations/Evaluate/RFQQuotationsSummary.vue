<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="RFQ & Item Readiness" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section>
        <q-select outlined emit-value map-options hide-bottom-space label="RFQ" option-value="Code" option-label="Code"
          :options="rfqs" :model-value="rfqCode" :loading="loading" @update:model-value="chooseRfq" />
      </q-card-section>
    </q-card>

    <template v-if="rfq && !loading">
      <SectionDividerLabel label="RFQ Details" />
      <q-card flat bordered :class="ui.cardClass">
        <q-card-section>
          <div :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">Sent</span>
            <span :class="ui.detailValClass">{{ summary.sentDates.join(', ') || '—' }}</span>
          </div>
          <div :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">Active Suppliers</span>
            <span :class="ui.detailValClass">{{ summary.suppliers }}</span>
          </div>
          <div :class="ui.detailLineClass" class="wrap">
            <span :class="ui.detailKeyClass">Active Quotations</span>
            <span :class="ui.detailValClass" class="text-no-wrap">
              {{ summary.unverifiedReceived }} Pending · {{ summary.verified }} Verified · {{ summary.selected }} Selected
            </span>
          </div>
          <div :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">Requested Items</span>
            <span :class="ui.detailValClass">{{ summary.items.lines }}</span>
          </div>
          <div :class="ui.detailLineClass">
            <span :class="ui.detailKeyClass">Total Quantity</span>
            <span :class="ui.detailValClass">{{ formatNumber(summary.items.quantity) }}</span>
          </div>
        </q-card-section>
      </q-card>

      <SectionDividerLabel label="RFQ Items" />
      <q-card flat bordered :class="ui.cardClass">
        <AppList separator item-class="bg-transparent" empty-text="This RFQ has no active items."
          :items="itemReadiness" :item-bordered="false" :gutter="false" :paginate="false">
          <template #item="{ item }">
            <q-item-section top>
              <q-item-label>{{ item.SKU }}</q-item-label>
              <q-item-label v-if="item.primary && item.primary !== item.SKU" caption>{{ item.primary }}</q-item-label>
              <q-item-label caption>
                <span class="inline-block q-mr-sm">{{ fulfillmentMarks[item.quoted] }} Quoted</span>
                <span class="inline-block q-mr-sm">
                  {{ item.quoted === 'No' ? fulfillmentMarks.Partial : fulfillmentMarks[item.qtyFulfilled] }} Qty Fulfilled
                </span>
                <span class="inline-block">
                  {{ item.quoted === 'No' ? fulfillmentMarks.Partial : fulfillmentMarks[item.qualityFulfilled] }} Quality Fulfilled
                </span>
              </q-item-label>
            </q-item-section>
            <q-item-section side top class="text-right">
              <q-item-label caption>Requested {{ item.Quantity }} {{ item.UOM }}</q-item-label>
              <q-item-label caption>Quote Count {{ item.quoteCount }}</q-item-label>
              <q-item-label class="text-weight-medium">
                Best Price · {{ item.bestPrice == null ? 'No rate' : money(item.bestPrice, baseCurrency) }}
              </q-item-label>
              <q-item-label v-if="item.bestPriceSupplier" caption>{{ item.bestPriceSupplier }}</q-item-label>
            </q-item-section>
          </template>
        </AppList>
      </q-card>

      <SectionDividerLabel label="RFQ Suppliers" />
      <q-card flat bordered :class="ui.cardClass">
        <AppList separator item-class="bg-transparent" empty-text="This RFQ has no suppliers."
          :items="summary.supplierRows" :item-bordered="false" :gutter="false" :paginate="false">
          <template #item="{ item }">
            <q-item-section>
              <q-item-label>{{ item.supplierName }}</q-item-label>
              <q-item-label caption>{{ item.progressLabel }}</q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-item-label v-if="item.quotationProgressLabels.length">{{ item.quotationProgressLabels.join(' · ') }}</q-item-label>
              <q-item-label v-if="item.cancelledComment" caption>{{ item.cancelledComment }}</q-item-label>
            </q-item-section>
          </template>
        </AppList>
      </q-card>
    </template>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationEvaluationContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationEvaluationContext'

defineOptions({ name: 'SupplierQuotationsEvaluateRFQQuotationsSummary', inheritAttrs: false })
const props = defineProps({ gutter: String, step: Number, summary: Boolean })
const {
  ui, visible, gutterClass, loading, rfqs, rfq, rfqCode, chooseRfq, summary, itemReadiness,
  fulfillmentMarks, formatNumber, money, baseCurrency
} = useQuotationEvaluationContext(props)
</script>
