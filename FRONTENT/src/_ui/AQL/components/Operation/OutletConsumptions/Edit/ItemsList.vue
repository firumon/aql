<template>
  <div v-if="canEdit">
    <SectionDividerLabel :label="title" />
    <q-card v-if="!rows.length" flat bordered :class="ui.cardClass">
      <q-card-section class="text-center text-grey-8">No consumed items.</q-card-section>
    </q-card>
    <AppList v-else item-key="sku" :items="rows" :item-class="ui.cardClass" :gutter="gutter" :paginate="false"
      :layout="['caption', 'label', 'caption']" :content="['sku', 'name', 'shelf']">
      <template #input="{ item }">
        <component header="Qty" :is="NumberField" :key="item.inputRevision" :model-value="item.qty" :config="item.field"
          @update:model-value="setQty(item.sku, $event)" />
      </template>
    </AppList>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useConsumptionEditItems } from 'src/_ui/AQL/composables/Operation/OutletConsumptions/Edit/useConsumptionEditContext'

defineOptions({ name: 'OutletConsumptionsEditItemsList', inheritAttrs: false })
defineProps({ title: String, gutter: { type: String, default: 'sm' } })

const { ui, canEdit, rows, setQty, NumberField } = useConsumptionEditItems()
</script>
