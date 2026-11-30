<template>
  <div :class="[attrs.class, `q-gutter-y-${attrs.gutter || ui.gutterFallback}`]">
    <SectionDividerLabel :label="title" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="pending">
        <q-skeleton type="text" width="40%" class="q-mb-sm" />
        <q-skeleton type="text" width="80%" />
      </q-card-section>

      <q-card-section v-else-if="!record" class="text-center q-py-lg">
        <q-icon name="inventory_2" :size="ui.emptyIconSize" :color="ui.emptyIconColor" class="q-mb-sm block q-mx-auto" />
        <div :class="ui.emptyTitleClass">No quotation items or totals</div>
      </q-card-section>

      <q-card-section v-else>
        <AppList :items="itemRows" item-key="code" :paginate="false" separator empty-icon="inventory_2"
          empty-text="No quoted items available.">
          <template #item="{ item, index }">
            <div class="full-width" :class="[ui.detailGridClass, ui.detailRowClass]" :style="rowDelay(index)">
              <div class="items-center" :class="[ui.detailLineClass, ui.detailRowClass]">
                <div :class="[ui.detailKeyClass, ui.flexWrapTextClass]">
                  <div class="text-weight-medium">{{ item.primary || item.sku }}</div>
                  <div v-if="item.secondary && item.secondary !== item.primary" class="text-caption">{{ item.secondary }}</div>
                  <div v-if="item.description" class="text-caption">{{ item.description }}</div>
                </div>
                <q-badge v-if="!item.quoted" rounded color="grey-7" label="Unquoted" />
                <q-badge v-else-if="item.avoided" rounded color="warning" label="Avoided" />
              </div>
              <div v-if="linked && item.requestedQty != null" :class="ui.detailLineClass">
                <span :class="ui.detailKeyClass">Requested Qty</span>
                <span :class="ui.detailValClass">{{ item.requestedQty }} {{ item.requestedUom }}</span>
              </div>
              <template v-if="item.quoted">
                <div :class="ui.detailLineClass">
                  <span :class="ui.detailKeyClass">Quoted Qty</span>
                  <span :class="ui.detailValClass">{{ item.quotedQty }} {{ item.quotedUom }}</span>
                </div>
                <div :class="ui.detailLineClass">
                  <span :class="ui.detailKeyClass">MOQ</span>
                  <span :class="ui.detailValClass">{{ item.moq ?? '—' }}</span>
                </div>
                <div :class="ui.detailLineClass">
                  <span :class="ui.detailKeyClass">Rate</span>
                  <span :class="ui.detailValClass">{{ money(item.rate) }}</span>
                </div>
                <div :class="ui.detailLineClass">
                  <span :class="ui.detailKeyClass">Line Total</span>
                  <span :class="ui.detailValClass">{{ money(item.lineTotal) }}</span>
                </div>
                <div v-if="linked" :class="ui.detailLineClass">
                  <span :class="ui.detailKeyClass">Quality Fulfillment</span>
                  <span :class="ui.detailValClass">{{ item.quality || '—' }}</span>
                </div>
                <div v-if="linked" :class="ui.detailLineClass">
                  <span :class="ui.detailKeyClass">Delivery Fulfillment</span>
                  <span :class="ui.detailValClass">{{ item.delivery || '—' }}</span>
                </div>
                <div v-if="item.remarks" :class="ui.detailLineClass">
                  <span :class="ui.detailKeyClass">Remarks</span>
                  <span :class="[ui.detailValClass, ui.flexWrapTextClass]">{{ item.remarks }}</span>
                </div>
              </template>
            </div>
          </template>
        </AppList>

        <q-separator class="q-my-sm" />

        <div :class="ui.detailGridClass">
          <div v-for="(entry, index) in totals" :key="entry.label" class="items-center" :class="[ui.detailLineClass, ui.detailRowClass]"
            :style="rowDelay(index)">
            <span :class="ui.detailKeyClass">{{ entry.label }}</span>
            <span :class="[ui.detailValClass, { 'text-weight-bold': entry.label === 'Total' }]">{{ entry.value }}</span>
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationView } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/View/useQuotationView'

defineOptions({ name: 'SupplierQuotationsViewQuotedItems', inheritAttrs: false })

const attrs = useAttrs()
defineProps({ title: { type: String, default: 'Quoted Items & Totals' } })

const { ui, pending, rowDelay, record, linked, itemRows, totals, money } = useQuotationView()
</script>
