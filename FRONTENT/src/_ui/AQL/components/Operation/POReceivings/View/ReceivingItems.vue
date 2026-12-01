<template>
  <div v-if="record" :class="gutterClass">
    <SectionDividerLabel label="Receiving Items" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="!itemRows.length" :class="ui.emptyCaptionClass">No active receiving items.</q-card-section>
      <q-list v-else separator>
        <q-item v-for="row in itemRows" :key="row.code">
          <q-item-section>
            <q-item-label class="text-subtitle2 text-weight-bold">{{ row.name }}</q-item-label>
            <q-item-label caption>
              {{ row.type }}
              <q-badge rounded :color="row.resolutionColor" :label="row.resolution" />
            </q-item-label>
            <q-item-label v-if="row.comment" caption>{{ row.comment }}</q-item-label>
            <q-item-label v-for="stamp in row.stamps" :key="stamp.label" caption>
              {{ stamp.label }} {{ stamp.at }} {{ stamp.by }}
              <span v-if="stamp.comment"> · {{ stamp.comment }}</span>
            </q-item-label>
          </q-item-section>
          <q-item-section side top>
            <q-item-label>{{ row.qty }}</q-item-label>
            <q-item-label><q-badge rounded :color="row.progressColor" :label="row.progress" /></q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useReceivingView } from 'src/_ui/AQL/composables/Operation/POReceivings/View/useReceivingView'

const props = defineProps({ gutter: String })
const { ui, record, gutterClass, itemRows } = useReceivingView(props)
</script>
