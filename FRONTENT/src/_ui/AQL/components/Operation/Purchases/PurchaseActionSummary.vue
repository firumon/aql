<template>
  <div :class="`q-gutter-y-${gutter || ui.gutterFallback}`">
    <div :class="ui.detailGridClass">
      <div v-for="entry in summary" :key="entry.label" :class="ui.detailLineClass">
        <span :class="ui.detailKeyClass">{{ entry.label }}</span>
        <span :class="ui.detailValClass">{{ entry.value }}</span>
      </div>
    </div>
    <q-separator />
    <AppList separator item-key="code" item-class="bg-transparent q-px-none" empty-icon="inventory_2"
      empty-text="No active purchase items." meta-label="qty" :item-bordered="false" :paginate="false" :clickable="false"
      :items="items" :layout="['label', 'caption']" :content="['name', 'lineTotal']" :meta-layout="['label']" />
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

defineProps({ gutter: String, summary: { type: Array, required: true }, items: { type: Array, required: true } })
const ui = useAQLConfig()
</script>
