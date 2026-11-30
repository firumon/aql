<template>
  <div v-if="linked" :class="[attrs.class, `q-gutter-y-${attrs.gutter || ui.gutterFallback}`]">
    <SectionDividerLabel :label="title" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="pending">
        <q-skeleton type="text" width="40%" class="q-mb-sm" />
        <q-skeleton type="text" width="80%" />
      </q-card-section>

      <q-card-section v-else-if="!requirements.length" class="text-center q-py-lg">
        <q-icon name="checklist" :size="ui.emptyIconSize" :color="ui.emptyIconColor" class="q-mb-sm block q-mx-auto" />
        <div :class="ui.emptyTitleClass">No requirements available</div>
      </q-card-section>

      <q-card-section v-else>
        <div class="text-weight-medium q-mb-sm">{{ requirementCounts.covered }} of {{ requirementCounts.total }} covered</div>
        <div :class="ui.detailGridClass">
          <div v-for="(entry, index) in requirements" :key="entry.key" class="items-center" :class="[ui.detailLineClass, ui.detailRowClass]"
            :style="rowDelay(index)">
            <div :class="[ui.detailKeyClass, ui.flexWrapTextClass]">
              <div>{{ entry.label }}</div>
              <div class="text-caption">{{ entry.value ?? '—' }}</div>
              <div v-if="entry.note" class="text-caption text-italic">{{ entry.note }}</div>
              <div v-if="entry.points != null && entry.points !== '' || entry.weight != null" class="text-caption">
                <div v-if="entry.points != null && entry.points !== ''">Option Points {{ entry.points }}</div>
                <div v-if="entry.weight != null">Weight {{ entry.weight }}</div>
              </div>
            </div>
            <q-badge rounded :color="entry.statusColor" :label="entry.statusLabel" />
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

defineOptions({ name: 'SupplierQuotationsViewRequirementFulfillment', inheritAttrs: false })

const attrs = useAttrs()
defineProps({ title: { type: String, default: 'Requirement Coverage' } })

const { ui, pending, rowDelay, linked, requirements, requirementCounts } = useQuotationView()
</script>
