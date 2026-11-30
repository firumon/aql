<template>
  <div v-if="visible && !form.direct && form.canReadQuotes" :class="gutterClass">
    <SectionDividerLabel label="Selected Items Summary" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-key="key" item-class="bg-transparent" empty-text="No items selected yet."
        meta-label="qtyLabel" meta-caption="rate" :item-bordered="false" :paginate="false" :clickable="false"
        :items="form.selectedItems" :layout="['caption', 'label', 'caption']" :content="['sku', 'productName', 'taxMeta']"
        :meta-layout="['label', 'caption']" />
    </q-card>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersSelectedItemsSummary', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass } = usePurchaseOrderFormContext(props)
</script>
