<template>
  <div v-if="itemBreakdown.length" :class="gutterClass">
    <SectionDividerLabel label="Stock Impact" />
    <q-card flat bordered :class="ui.cardClass">
      <template v-if="hasStockToDeduct">
        <q-card-section class="bg-amber-1 text-amber-10 text-caption">
          <div class="row items-center no-wrap" :class="inlineGutterClass">
            <q-icon name="info" size="xs" aria-hidden="true" />
            <span>Stocked quantities below will be deducted from warehouse stock.</span>
          </div>
        </q-card-section>
        <q-separator />
      </template>
      <AppList separator item-key="code" item-class="bg-transparent" meta-label="deductLabel" meta-caption="deductCaption"
        :item-bordered="false" :paginate="false" :clickable="false" :items="itemBreakdown" :layout="['label', 'caption']"
        :content="['name', 'orderedCaption']" :meta-layout="['label', 'caption']" />
    </q-card>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseForceCancelContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseForceCancelContext'

const props = defineProps({ gutter: String })
const { itemBreakdown, hasStockToDeduct, gutterClass, inlineGutterClass, ui } = usePurchaseForceCancelContext(props)
</script>
