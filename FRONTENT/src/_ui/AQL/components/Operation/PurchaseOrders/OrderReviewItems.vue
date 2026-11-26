<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Order Items" />

    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-key="key" item-class="bg-transparent" meta-label="total" meta-caption="qtyRate"
        :item-bordered="false" :paginate="false" :clickable="false" :items="form.itemRows"
        :layout="['caption', 'label', 'caption', 'caption', 'caption']" :content="['sku', 'productName', 'taxMeta', false, false]"
        :meta-layout="['label', 'caption']">
        <template #content3="{ item }">
          <q-item-label v-if="item.row.Description" caption style="white-space: pre-line">{{ item.row.Description }}</q-item-label>
        </template>
        <template #content4="{ item }">
          <q-item-label v-if="item.row.Remarks" caption style="white-space: pre-line">{{ item.row.Remarks }}</q-item-label>
        </template>
      </AppList>
    </q-card>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersOrderReviewItems', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass } = usePurchaseOrderFormContext(props)
</script>
