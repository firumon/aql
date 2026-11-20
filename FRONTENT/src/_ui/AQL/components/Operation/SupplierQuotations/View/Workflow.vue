<template>
  <div :class="[attrs.class, `q-gutter-y-${attrs.gutter || ui.gutterFallback}`]">
    <SectionDividerLabel :label="title" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="pending">
        <q-skeleton type="text" width="40%" class="q-mb-sm" />
        <q-skeleton type="text" width="80%" />
      </q-card-section>

      <q-card-section v-else-if="!events.length" class="text-center q-py-lg">
        <q-icon name="history" :size="ui.emptyIconSize" :color="ui.emptyIconColor" class="q-mb-sm block q-mx-auto" />
        <div :class="ui.emptyTitleClass">Nothing recorded yet</div>
      </q-card-section>

      <q-card-section v-else :class="ui.detailGridClass">
        <q-timeline color="primary" layout="dense">
          <q-timeline-entry v-for="(event, index) in events" :key="event.state" :icon="event.icon" :color="event.color"
            :class="ui.detailRowClass" :style="rowDelay(index)">
            <template #title>
              <div class="row items-center no-wrap q-gutter-x-xs">
                <q-badge rounded :color="event.color" :label="event.label" />
                <span v-if="event.title !== event.label" class="text-body2 text-weight-medium text-grey-8">{{ event.title }}</span>
              </div>
            </template>

            <template #subtitle>
              <span class="text-caption text-grey-7">
                <template v-if="event.by">By {{ event.by }}</template>
                <template v-if="event.at">{{ event.by ? ' at ' : '' }}{{ toDateTime24(event.at) || event.at }}</template>
              </span>
            </template>

            <div v-if="event.comment" class="text-caption text-italic text-grey-7">{{ event.comment }}</div>
          </q-timeline-entry>
        </q-timeline>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useQuotationView } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/View/useQuotationView'

defineOptions({ name: 'SupplierQuotationsViewWorkflow', inheritAttrs: false })

const attrs = useAttrs()
defineProps({ title: { type: String, default: 'Workflow Timeline' } })

const { ui, pending, rowDelay, events, toDateTime24 } = useQuotationView()
</script>
