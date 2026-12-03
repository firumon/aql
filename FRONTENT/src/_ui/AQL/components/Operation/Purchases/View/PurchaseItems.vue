<template>
  <div v-if="record" :class="gutterClass">
    <SectionDividerLabel label="Purchase Items" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-key="code" item-class="bg-transparent" empty-icon="inventory_2" empty-text="No active purchase items."
        meta-label="lineTotal" meta-caption="stockCaption" :item-bordered="false" :paginate="false" :clickable="false"
        :items="itemRows" :layout="['label', 'caption', 'caption', 'caption']" :content="['name', 'qtyRate', 'tax', false]"
        :meta-layout="['label', 'caption']">
        <template #content3="{ item }">
          <q-item-label v-if="item.remarks" caption style="white-space: pre-line">{{ item.remarks }}</q-item-label>
        </template>
      </AppList>
    </q-card>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseViewContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseViewContext'

const props = defineProps({ gutter: String })
const { ui, record, gutterClass, itemRows } = usePurchaseViewContext(props)
</script>
