<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Selected / Evaluable Quotations" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-class="bg-transparent" empty-text="No quotations are ready to evaluate."
        :items="evaluationChoices" :item-bordered="false" :gutter="false" :paginate="false">
        <template #item="{ item: row }">
          <q-item-section>
            <div class="row items-center justify-between no-wrap">
              <q-checkbox class="col text-weight-medium" :label="row.$supplier?.Name || row.SupplierCode"
                :disable="!row.canStage" :model-value="selectedCodes.has(row.Code)"
                @update:model-value="setSelected(row.Code, $event)" />
              <q-chip class="q-ma-none q-ml-sm" :label="'Score ' + formatNumber(row.score) + '/100'" />
            </div>
            <template v-if="selectedCodes.has(row.Code)">
              <q-item-label caption>{{ row.PartialQuoting === 'Yes' ? 'Choose items to include' : 'Whole quote selected' }}</q-item-label>
              <q-list separator class="q-mt-xs">
                <q-item v-for="item in row.quotedItems" :key="item.Code" class="q-px-none">
                  <q-item-section side>
                    <q-checkbox :aria-label="'Include ' + item.SKU" :disable="!item.canUpdate" :model-value="item.included"
                      @update:model-value="setReviewChoice(row.Code, 'included', $event, item)" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>{{ item.label }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-item-label caption>{{ item.Quantity }} {{ item.UOM }}</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </template>
          </q-item-section>
        </template>
      </AppList>
    </q-card>

    <SectionDividerLabel label="Remaining / Unquoted Items" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-class="bg-transparent" empty-text="All active RFQ items are covered."
        :items="reviewSummary.remaining" :label="item => item.primary || item.SKU" caption="SKU"
        :item-bordered="false" :gutter="false" :paginate="false" />
    </q-card>

    <template v-if="lines.length">
      <SectionDividerLabel label="Item Comparison" />
      <q-card flat bordered :class="ui.cardClass">
        <q-card-section :class="gutterClass">
          <q-select outlined emit-value map-options hide-bottom-space label="RFQ item" option-value="Code"
            :option-label="row => row?.primary || row?.SKU || ''" :options="lines" :model-value="activeItem"
            @update:model-value="chooseItem" />
          <AppList separator item-class="bg-transparent" empty-text="No selected quotations quote this item."
            :items="itemComparison" :item-key="row => row.quotedItem?.Code || row.Code"
            :item-bordered="false" :gutter="false" :paginate="false">
            <template #item="{ item: row }">
              <q-item-section>
                <q-item-label>{{ row.$supplier?.Name || row.SupplierCode }}</q-item-label>
                <q-item-label caption v-if="row.PartialQuoting === 'Yes'">Partial Quoting</q-item-label>
                <q-item-label caption>Quality {{ row.quotedItem.QualityFulfillment || '—' }}</q-item-label>
                <q-item-label caption>Delivery {{ row.quotedItem.DeliveryFulfillment || '—' }}</q-item-label>
              </q-item-section>
              <q-item-section side top class="text-right">
                <q-item-label caption>Quoted Qty {{ row.quotedItem.Quantity }} {{ row.quotedItem.UOM }}</q-item-label>
                <q-item-label caption>MOQ {{ formatNumber(row.quotedItem.MOQ) }}</q-item-label>
                <q-item-label class="text-weight-medium">Unit Rate {{ money(row.convertedRate, row.baseCurrency) }}</q-item-label>
                <q-item-label v-if="row.Currency !== row.baseCurrency" caption>({{ money(row.originalRate, row.Currency) }})</q-item-label>
              </q-item-section>
            </template>
          </AppList>
        </q-card-section>
      </q-card>
    </template>

    <SectionDividerLabel label="Reject Unselected Verified Quotes" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section class="text-caption">Unchecked quotations stay Verified.</q-card-section>
      <AppList separator item-class="bg-transparent" empty-text="No unselected verified quotations."
        :items="rejectChoices" :item-bordered="false" :gutter="false" :paginate="false">
        <template #item="{ item: row }">
          <q-item-section side top>
            <q-checkbox :aria-label="'Reject ' + row.Code" :disable="!row.canReject" :model-value="row.reject"
              @update:model-value="setReviewChoice(row.Code, 'reject', $event)" />
          </q-item-section>
          <q-item-section :class="gutterClass">
            <q-item-label>{{ row.$supplier?.Name || row.SupplierCode }}</q-item-label>
            <q-input v-if="row.reject" outlined hide-bottom-space required type="textarea" rows="2" label="Rejection Comment"
              :disable="!row.canReject" :model-value="row.rejectionComment"
              @update:model-value="setReviewChoice(row.Code, 'rejectionComment', $event)" />
          </q-item-section>
        </template>
      </AppList>
    </q-card>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationEvaluationContext } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationEvaluationContext'

defineOptions({ name: 'SupplierQuotationsEvaluateQuotedItemComparison', inheritAttrs: false })
const props = defineProps({ gutter: String, step: Number })
const {
  ui, visible, gutterClass, lines, activeItem, chooseItem, itemComparison, evaluationChoices, selectedCodes, setSelected,
  reviewSummary, rejectChoices, setReviewChoice, money, formatNumber
} = useQuotationEvaluationContext(props)
</script>
