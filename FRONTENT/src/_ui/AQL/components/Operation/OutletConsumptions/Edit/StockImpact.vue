<template>
  <div v-if="canEdit">
    <SectionDividerLabel :label="title" />
    <q-card v-if="!rows.length" flat bordered :class="ui.cardClass">
      <q-card-section class="text-center text-grey-8">No changes yet.</q-card-section>
    </q-card>
    <AppList v-else item-key="sku" caption="sku" label="name" meta-label="transition" badge="delta"
      :items="rows" :item-class="ui.cardClass" :gutter="gutter" :paginate="false"
      :layout="['caption', 'label']" :meta-layout="['label', 'badge']" :badge-color="(row) => row.color" />
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useConsumptionEditImpact } from 'src/_ui/AQL/composables/Operation/OutletConsumptions/Edit/useConsumptionEditContext'

defineOptions({ name: 'OutletConsumptionsEditStockImpact', inheritAttrs: false })
defineProps({ title: String, gutter: { type: String, default: 'sm' } })

const { ui, canEdit, rows } = useConsumptionEditImpact()
</script>
