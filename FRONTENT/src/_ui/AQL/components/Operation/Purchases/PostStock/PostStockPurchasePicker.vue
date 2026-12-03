<template>
  <div v-if="!bound || details" :class="gutterClass">
    <template v-if="!bound">
      <SectionDividerLabel label="Purchase" />
      <q-card flat bordered :class="ui.cardClass">
        <q-card-section>
          <q-select :model-value="code" :options="choices" label="Select Purchase" outlined emit-value map-options clearable
            :disable="saving" @update:model-value="select" />
        </q-card-section>
      </q-card>
    </template>

    <template v-if="details">
      <SectionDividerLabel label="Purchase Overview" />
      <q-card flat bordered :class="ui.cardClass">
        <q-card-section>
          <div class="row items-center justify-between" :class="columnGutterClass">
            <div class="col">
              <div class="text-subtitle2 text-weight-bold">{{ details.code }}</div>
              <div class="text-caption text-grey-7">{{ details.supplier }}</div>
              <div v-if="details.warehouse" class="text-caption text-grey-7">{{ details.warehouse }}</div>
            </div>
            <div class="col-auto row q-gutter-x-xs">
              <q-badge rounded :color="details.progressColor">{{ details.progress }}</q-badge>
              <q-badge rounded :color="details.stockColor">{{ details.stockStatus }}</q-badge>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </template>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchasePostStockContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchasePostStockContext'

const props = defineProps({ gutter: String })

const { bound, code, choices, details, saving, select, gutterClass, columnGutterClass, ui } = usePurchasePostStockContext(props)
</script>
