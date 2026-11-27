<template>
  <div v-if="lockReason">
    <SectionDividerLabel :label="title" />
    <q-card flat bordered :class="[ui.cardClass, 'border-warning']">
      <q-card-section class="row items-start no-wrap q-gutter-sm">
        <q-icon name="lock" color="warning" size="24px" />
        <div class="col text-body2 text-orange-10" role="status">{{ lockReason }}</div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useConsumptionEditContext } from 'src/_ui/AQL/composables/Operation/OutletConsumptions/Edit/useConsumptionEditContext'

defineOptions({ name: 'OutletConsumptionsEditLockCard', inheritAttrs: false })
defineProps({ title: String })

const { ui, lockReason } = useConsumptionEditContext()
</script>
