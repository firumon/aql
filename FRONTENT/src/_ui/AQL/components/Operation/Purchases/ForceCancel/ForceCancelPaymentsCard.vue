<template>
  <div v-if="activePayments.length" :class="gutterClass">
    <SectionDividerLabel label="Payments to Cancel" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section class="bg-amber-1 text-amber-10 text-caption">
        <div class="row items-center no-wrap" :class="inlineGutterClass">
          <q-icon name="info" size="xs" aria-hidden="true" />
          <span>Active payments below will be cancelled.</span>
        </div>
      </q-card-section>
      <q-separator />
      <AppList separator item-key="code" item-class="bg-transparent" meta-label="amount" meta-caption="actionCaption"
        :item-bordered="false" :paginate="false" :clickable="false" :items="activePayments" :layout="['label']"
        :content="['details']" :meta-layout="['label', 'caption']" />
    </q-card>
  </div>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseForceCancelContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseForceCancelContext'

const props = defineProps({ gutter: String })
const { activePayments, gutterClass, inlineGutterClass, ui } = usePurchaseForceCancelContext(props)
</script>
