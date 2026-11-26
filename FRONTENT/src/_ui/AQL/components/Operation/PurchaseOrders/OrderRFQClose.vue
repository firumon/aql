<template>
  <div v-if="visible && form.closeOffers.length" :class="gutterClass">
    <SectionDividerLabel label="Close Covered RFQs" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section :class="gutterClass">
        <div class="text-caption">Untick any covered RFQ you want to leave open.</div>
        <AppList separator item-key="code" selectable="left" item-class="bg-transparent" caption-class="ellipsis"
          :item-bordered="false" :paginate="false" :items="form.closeOffers"
          :layout="['label', 'caption', 'caption']" :content="['label', 'caption', 'secondCaption']">
          <template #checkbox="{ item }">
            <q-checkbox :model-value="item.checked" :aria-label="item.code" @update:model-value="form.toggleRFQ(item, $event)"
              @click.stop />
          </template>
        </AppList>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseOrderFormContext } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

defineOptions({ name: 'PurchaseOrdersOrderRFQClose', inheritAttrs: false })
const props = defineProps({ step: Number, gutter: String })
const { ui, form, visible, gutterClass } = usePurchaseOrderFormContext(props)
</script>
