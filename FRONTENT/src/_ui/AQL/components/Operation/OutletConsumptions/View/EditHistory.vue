<template>
  <div v-if="entries.length">
    <SectionDividerLabel :label="title" />
    <div :class="`q-gutter-y-${gutter}`">
      <q-card v-for="entry in entries" :key="entry.key" flat bordered :class="ui.cardClass">
        <q-card-section>
          <div class="row items-start q-col-gutter-sm text-subtitle2">
            <div class="col aql-flex-wrap-text">{{ entry.by }}</div>
            <div class="col text-right aql-flex-wrap-text">{{ entry.time }}</div>
          </div>
        </q-card-section>
        <template v-if="entry.changes.length">
          <q-separator />
          <AppList separator dense class="aql-grouped-list-body" item-key="sku" caption="sku" label="name" meta-label="transition"
            :items="entry.changes" :layout="['caption', 'label']" :meta-layout="['label']"
            :item-bordered="false" :gutter="false" :paginate="false" />
        </template>
        <template v-if="entry.comment">
          <q-separator />
          <q-card-section class="text-warning aql-flex-wrap-text">{{ entry.comment }}</q-card-section>
        </template>
      </q-card>
    </div>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useConsumptionEditHistory } from 'src/_ui/AQL/composables/Operation/OutletConsumptions/View/useConsumptionEditHistory'

defineOptions({ name: 'OutletConsumptionsViewEditHistory', inheritAttrs: false })
defineProps({ title: String, gutter: { type: String, default: 'sm' } })

const { ui, entries } = useConsumptionEditHistory()
</script>
