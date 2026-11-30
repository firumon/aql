<template>
  <div v-if="linked" :class="[attrs.class, `q-gutter-y-${attrs.gutter || ui.gutterFallback}`]">
    <SectionDividerLabel :label="title" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="pending">
        <q-skeleton type="text" width="40%" class="q-mb-sm" />
        <q-skeleton type="text" width="80%" />
      </q-card-section>

      <q-card-section v-else-if="!record" class="text-center q-py-lg">
        <q-icon name="rule" :size="ui.emptyIconSize" :color="ui.emptyIconColor" class="q-mb-sm block q-mx-auto" />
        <div :class="ui.emptyTitleClass">No fulfillment summary</div>
      </q-card-section>

      <q-card-section v-else>
        <div :class="ui.detailGridClass">
          <div v-for="(entry, index) in fulfillments" :key="entry.label" class="items-center" :class="[ui.detailLineClass, ui.detailRowClass]"
            :style="rowDelay(index)">
            <span :class="ui.detailKeyClass">{{ entry.label }}</span>
            <q-badge rounded :color="entry.color" :label="entry.value || '—'" />
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationView } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/View/useQuotationView'

defineOptions({ name: 'SupplierQuotationsViewQuotationFulfillment', inheritAttrs: false })

const attrs = useAttrs()
defineProps({ title: { type: String, default: 'Fulfillment Summary' } })

const { ui, pending, rowDelay, record, linked, fulfillments } = useQuotationView()
</script>
