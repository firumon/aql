<template>
  <div v-if="purchase" :class="gutterClass">
    <SectionDividerLabel label="Items to Stock" />
    <q-card v-if="!canUse" flat bordered :class="ui.cardClass">
      <q-card-section class="text-body2 text-grey-7">
        This purchase is not eligible for stock posting.
      </q-card-section>
    </q-card>
    <q-card v-else flat bordered :class="ui.cardClass">
      <template v-for="(row, idx) in rows" :key="row.code">
        <q-separator v-if="idx > 0" />
        <q-card-section :class="gutterClass">
          <div>
            <div class="row items-start justify-between" :class="columnGutterClass">
              <div class="col">
                <div class="text-subtitle2 text-weight-bold">{{ row.name }}</div>
                <div class="text-caption text-grey-7">{{ row.sku }}</div>
              </div>
              <div class="col-auto text-right">
                <div class="text-caption text-grey-7">Ordered: {{ row.total }} {{ row.uom }}</div>
                <div class="text-caption text-weight-medium">Remaining: {{ row.remaining }} {{ row.uom }}</div>
              </div>
            </div>
          </div>
          <div v-if="row.remaining > 0">
            <div class="row" :class="columnGutterClass">
              <div class="col-6">
                <q-input outlined hide-bottom-space type="number" label="Post Qty" min="0" :model-value="row.qty" :max="row.remaining"
                  :disable="saving" :error="row.invalid" :error-message="row.errorMsg"
                  @update:model-value="val => setEntry(row.code, { qty: Number(val || 0) })" />
              </div>
              <div class="col-6">
                <component :is="OpenSelectField" :model-value="row.storageName" :record="row"
                  :config="storageFieldConfig" header="Storage Name"
                  @update:model-value="val => setEntry(row.code, { storageName: val || '_default' })" />
              </div>
            </div>
          </div>
          <div v-else class="text-caption text-positive">Fully stocked</div>
        </q-card-section>
      </template>
    </q-card>
    <q-banner v-if="gate" rounded class="bg-negative text-white">
      {{ gate }}
    </q-banner>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { resolveFieldComponent } from 'src/_fields/useFieldResolver'
import { usePurchasePostStockContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchasePostStockContext'

const props = defineProps({ gutter: String })

const {
  purchase, canUse, rows, gate, saving, setEntry,
  gutterClass, columnGutterClass, storageOptions, ui
} = usePurchasePostStockContext(props)
const OpenSelectField = resolveFieldComponent('openselect', 'add')
const storageFieldConfig = computed(() => ({
  label: 'Storage Name',
  options: storageOptions.value,
  freeTextLabel: 'Add New Storage',
  hideBottomSpace: true,
  disable: saving.value
}))
</script>
