<template>
  <div v-if="details" :class="gutterClass">
    <SectionDividerLabel label="Receiving Items" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="!rows.length" :class="ui.emptyCaptionClass">No active receiving items.</q-card-section>
      <q-list v-else separator>
        <q-item v-for="row in rows" :key="row.code">
          <q-item-section side top>
            <q-checkbox :model-value="row.checked" :disable="row.disabled || saving" :aria-label="`Select ${row.name}`"
              @update:model-value="toggle(row.code, $event)" />
          </q-item-section>
          <q-item-section>
            <q-item-label class="text-subtitle2 text-weight-bold">{{ row.name }}</q-item-label>
            <q-item-label caption>{{ row.type }} · {{ row.resolution }}</q-item-label>
            <q-item-label v-if="row.comment" caption>{{ row.comment }}</q-item-label>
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
import { useReceivingSettleContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingSettleContext'

const props = defineProps({ gutter: String })
const { ui, gutterClass, details, rows, toggle, saving } = useReceivingSettleContext(props)
</script>
