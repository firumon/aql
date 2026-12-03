<template>
  <div v-if="record" :class="gutterClass">
    <SectionDividerLabel label="Payments" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList separator item-key="code" item-class="bg-transparent" empty-icon="payments" empty-text="No payments recorded yet."
        meta-label="statusLabel" :item-bordered="false" :paginate="false" :clickable="false" :items="paymentRows"
        :layout="['label', 'caption', 'caption']" :content="['label', 'details', false]" :meta-layout="['label']">
        <template #content0="{ item }">
          <q-item-label class="text-weight-bold" :class="{ 'text-strike text-grey-6': !item.active }">{{ item.label }}</q-item-label>
        </template>
        <template #content2="{ item }">
          <q-item-label v-if="item.remarks" caption style="white-space: pre-line">{{ item.remarks }}</q-item-label>
        </template>
        <template #meta0="{ item }">
          <q-item-label :class="{ 'text-grey-6': !item.active }">{{ item.statusLabel }}</q-item-label>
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
const { ui, record, gutterClass, paymentRows } = usePurchaseViewContext(props)
</script>
