<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Inspected Items" />
    <q-card flat bordered :class="ui.cardClass">
      <q-list separator>
        <q-item v-for="row in review" :key="row.key">
          <q-item-section>
            <q-item-label class="text-weight-bold">{{ row.title }}</q-item-label>
            <q-item-label caption>{{ row.Type }} · {{ row.resolution }}</q-item-label>
            <q-item-label v-if="row.Comment" caption>{{ row.Comment }}</q-item-label>
          </q-item-section>
          <q-item-section side top>{{ row.Quantity }} {{ row.uom }}</q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useReceivingFormContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingFormContext'

const props = defineProps({ step: Number, gutter: String })
const { ui, visible, gutterClass, review } = useReceivingFormContext(props)
</script>
