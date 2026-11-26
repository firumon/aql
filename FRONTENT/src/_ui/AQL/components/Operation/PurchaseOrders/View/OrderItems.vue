<template>
  <div :class="[attrs.class, `q-gutter-y-${attrs.gutter || ui.gutterFallback}`]">
    <SectionDividerLabel :label="title" />

    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="pending">
        <q-skeleton type="text" width="40%" class="q-mb-sm" />
        <q-skeleton type="text" width="80%" />
      </q-card-section>

      <q-card-section v-else-if="!record" class="text-center q-py-lg">
        <q-icon name="inventory_2" :size="ui.emptyIconSize" :color="ui.emptyIconColor" class="q-mb-sm block q-mx-auto" />
        <div :class="ui.emptyTitleClass">No order items</div>
      </q-card-section>

      <AppList v-else separator item-key="code" item-class="bg-transparent" empty-icon="inventory_2" empty-text="No active order items."
        meta-label="total" meta-caption="qtyRate" :item-bordered="false" :paginate="false" :clickable="false" :items="itemRows"
        :layout="['caption', 'label', 'caption', 'caption', 'caption']" :content="['sku', 'productName', 'taxMeta', false, false]"
        :meta-layout="['label', 'caption']">
        <template #content3="{ item }">
          <q-item-label v-if="item.description" caption style="white-space: pre-line">{{ item.description }}</q-item-label>
        </template>
        <template #content4="{ item }">
          <q-item-label v-if="item.remarks" caption style="white-space: pre-line">{{ item.remarks }}</q-item-label>
        </template>
      </AppList>
    </q-card>
  </div>
</template>

<script setup>
import { useAttrs } from 'vue'
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderView } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/View/usePurchaseOrderView'

defineOptions({ name: 'PurchaseOrdersViewOrderItems', inheritAttrs: false })
defineProps({ title: { type: String, default: 'Order Items' } })

const attrs = useAttrs()
const { ui, pending, record, itemRows } = usePurchaseOrderView()
</script>
