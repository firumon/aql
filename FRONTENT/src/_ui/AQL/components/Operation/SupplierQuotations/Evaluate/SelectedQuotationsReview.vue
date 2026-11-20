<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Selected Quotations" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-class="bg-transparent" empty-text="No quotations are selected."
        :items="review" :item-bordered="false" :gutter="false" :paginate="false">
        <template #item="{ item: row }">
          <q-item-section>
            <q-item-label class="text-weight-medium">{{ row.$supplier?.Name || row.SupplierCode }}</q-item-label>
            <q-item-label caption>
              {{ row.Code }} · Score {{ formatNumber(row.score) }}/100 · Total {{ money(row.convertedTotal, row.baseCurrency) }}
            </q-item-label>
            <q-item-label caption v-if="row.deliveryDates.length">Quoted delivery {{ row.deliveryDates.join(', ') }}</q-item-label>
            <q-item-label caption v-if="row.requiredBy">Required by {{ row.requiredBy }}</q-item-label>
            <q-item-label caption v-if="row.ValidUntilDate">Valid until {{ row.ValidUntilDate }}</q-item-label>
            <q-list separator class="q-mt-xs">
              <q-item v-for="item in row.quotedItems" :key="item.Code" class="q-px-none">
                <q-item-section>
                  <q-item-label>{{ item.included ? '✅' : '❌' }} {{ item.label }}</q-item-label>
                  <q-item-label caption>{{ item.included ? 'Included' : 'Avoided' }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-item-label caption>{{ item.Quantity }} {{ item.UOM }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-item-section>
        </template>
      </AppList>
    </q-card>

    <SectionDividerLabel label="Remaining / Unquoted RFQ Items" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-class="bg-transparent" empty-text="All active RFQ items are covered."
        :items="reviewSummary.remaining" :label="item => item.primary || item.SKU" caption="SKU"
        :item-bordered="false" :gutter="false" :paginate="false" />
    </q-card>

    <SectionDividerLabel label="Rejected Quotations" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-class="bg-transparent" empty-text="No quotations are marked for rejection."
        :items="rejectedQuotations" :item-bordered="false" :gutter="false" :paginate="false">
        <template #item="{ item: row }">
          <q-item-section>
            <q-item-label>❌ {{ row.$supplier?.Name || row.SupplierCode }}</q-item-label>
            <q-item-label caption>{{ row.Code }} · {{ row.rejectionComment }}</q-item-label>
          </q-item-section>
        </template>
      </AppList>
    </q-card>

    <SectionDividerLabel label="Staying Verified" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-class="bg-transparent" empty-text="No untouched verified quotations."
        :items="stayingVerified" :label="row => row.$supplier?.Name || row.SupplierCode" caption="Code"
        :item-bordered="false" :gutter="false" :paginate="false" />
    </q-card>

    <SectionDividerLabel label="Returning to Verified" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-class="bg-transparent" empty-text="No saved selections were removed."
        :items="deselectedQuotations" :label="row => row.$supplier?.Name || row.SupplierCode" caption="Code"
        :item-bordered="false" :gutter="false" :paginate="false" />
    </q-card>

    <div v-if="submissionProblem" role="status" :class="ui.emptyCaptionClass">{{ submissionProblem }}</div>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationEvaluationContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationEvaluationContext'

defineOptions({ name: 'SupplierQuotationsEvaluateSelectedQuotationsReview', inheritAttrs: false })
const props = defineProps({ gutter: String, step: Number })
const {
  ui, visible, gutterClass, review, reviewSummary, rejectedQuotations, stayingVerified, deselectedQuotations,
  submissionProblem, formatNumber, money
} = useQuotationEvaluationContext(props)
</script>
