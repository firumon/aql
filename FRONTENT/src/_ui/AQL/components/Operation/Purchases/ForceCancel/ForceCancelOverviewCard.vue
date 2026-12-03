<template>
  <div v-if="overviewItems.length" :class="gutterClass">
    <SectionDividerLabel label="Purchase Overview" />
    <q-card flat bordered :class="ui.cardClass">
      <AppList item-key="code" item-class="bg-transparent" chip="total" :item-bordered="false" :paginate="false"
        :clickable="false" :items="overviewItems" :layout="['label', 'caption']" :content="['code', 'details']"
        :meta-layout="['chip']" />
    </q-card>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseForceCancelContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseForceCancelContext'

const props = defineProps({ gutter: String })
const { overviewItems, gutterClass, ui } = usePurchaseForceCancelContext(props)
</script>
