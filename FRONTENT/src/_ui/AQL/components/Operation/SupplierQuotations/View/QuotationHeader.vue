<template>
  <div :class="[attrs.class, `q-gutter-y-${attrs.gutter || ui.gutterFallback}`]">
    <SectionDividerLabel :label="title" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="pending">
        <q-skeleton type="text" width="40%" class="q-mb-sm" />
        <q-skeleton type="text" width="80%" />
      </q-card-section>

      <q-card-section v-else-if="!record" class="text-center q-py-lg">
        <q-icon name="request_quote" :size="ui.emptyIconSize" :color="ui.emptyIconColor" class="q-mb-sm block q-mx-auto" />
        <div :class="ui.emptyTitleClass">No quotation</div>
        <div :class="ui.emptyCaptionClass">This record could not be loaded.</div>
      </q-card-section>

      <q-card-section v-else>
        <div :class="ui.detailGridClass">
          <div class="items-center" :class="[ui.detailLineClass, ui.detailRowClass]" :style="rowDelay(0)">
            <span :class="ui.detailKeyClass">Progress</span>
            <span :class="ui.detailValClass" class="flex items-center">
              <q-icon :name="progressIcon(record.Progress)" :color="progressColor(record.Progress)" size="16px" class="q-mr-xs" />
              <q-badge rounded :color="progressColor(record.Progress)" :label="progressLabel(record.Progress)" />
            </span>
          </div>

          <div v-for="(entry, index) in header" :key="entry.label" class="items-center" :class="[ui.detailLineClass, ui.detailRowClass]"
            :style="rowDelay(index + 1)">
            <span :class="ui.detailKeyClass">{{ entry.label }}</span>
            <span :class="[ui.detailValClass, ui.flexWrapTextClass]">
              <q-btn v-if="entry.key === 'RFQCode' && entry.value && canReadRFQ" flat no-caps color="primary"
                :label="entry.value" @click="openRFQ(entry.value)" />
              <template v-else>{{ entry.value ?? '—' }}</template>
            </span>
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

defineOptions({ name: 'SupplierQuotationsViewQuotationHeader', inheritAttrs: false })

const attrs = useAttrs()
defineProps({ title: { type: String, default: 'Quotation Details' } })

const { ui, pending, rowDelay, record, header, canReadRFQ, openRFQ, progressColor, progressIcon, progressLabel } = useQuotationView()
</script>
