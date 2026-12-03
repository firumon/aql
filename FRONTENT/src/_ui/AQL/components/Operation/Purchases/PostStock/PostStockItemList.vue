<template>
  <div v-if="purchase" :class="gutterClass">
    <SectionDividerLabel label="Items to Stock" />
    <q-card v-if="!canUse" flat bordered :class="ui.cardClass">
      <q-card-section class="text-body2 text-grey-7">
        This purchase is not eligible for stock posting.
      </q-card-section>
    </q-card>
    <q-card v-else flat bordered :class="ui.cardClass">
      <q-list separator>
        <q-item v-for="row in rows" :key="row.code" class="q-px-none" role="none">
          <q-item-section :class="gutterClass">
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
                  <q-input :model-value="row.qty" type="number" label="Post Qty" outlined min="0" :max="row.remaining"
                    :disable="saving" :error="row.invalid" :error-message="row.errorMsg"
                    @update:model-value="val => setEntry(row.code, { qty: Number(val || 0) })" />
                </div>
                <div class="col-6">
                  <q-input :model-value="row.storageName" label="Storage Name" outlined :disable="saving"
                    @update:model-value="val => setEntry(row.code, { storageName: val || '_default' })" />
                </div>
              </div>
            </div>
            <div v-else class="text-caption text-positive">Fully stocked</div>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
    <q-banner v-if="gate" rounded class="bg-negative text-white">
      {{ gate }}
    </q-banner>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchasePostStockContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchasePostStockContext'

const props = defineProps({ gutter: String })

const { purchase, canUse, rows, gate, saving, setEntry, gutterClass, columnGutterClass, ui } = usePurchasePostStockContext(props)
</script>
