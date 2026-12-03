<template>
  <div v-if="isActive" :class="gutterClass">
    <SectionDividerLabel label="Items" icon="inventory_2" />
    <q-card flat bordered :class="ui.cardClass">
      <q-list separator>
        <q-item
          v-for="line in session.items.value"
          :key="session.itemKey(line)"
          class="q-px-md q-py-sm"
          role="none"
        >
          <q-item-section>
            <div class="text-subtitle2 text-weight-bold">
              {{ session.source.skuName(line.SKU) }}
            </div>
            <div class="text-caption text-grey-7">
              {{ line.Quantity }} {{ session.skuUom(line.SKU) }} × {{ session.formatMoney(line.Rate) }}
              <span v-if="Number(line.DiscountAmount) > 0"> · Disc: {{ session.formatMoney(line.DiscountAmount) }}</span>
              <span v-if="line.TaxCode"> · Tax: {{ session.source.taxLabel(line.TaxCode) }}</span>
            </div>
            <div v-if="line.Remarks" class="text-caption text-grey-7">
              {{ line.Remarks }}
            </div>
          </q-item-section>
          <q-item-section side top class="text-right">
            <div class="text-subtitle2 text-weight-bold">
              {{ session.formatMoney(line.LineTotal || 0) }}
            </div>
            <div class="text-caption text-grey-7">
              Tax: {{ session.formatMoney(line.TaxAmount || 0) }}
            </div>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { usePurchaseFormContext } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

defineOptions({ name: 'PurchaseReviewItems' })
const props = defineProps({
  gutter: String,
  step: { type: Number, default: 4 }
})
const { session, ui, gutterClass, isActive } = usePurchaseFormContext(props)
</script>
