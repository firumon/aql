<template>
  <ResourceActionItem v-bind="$attrs" :show="show" :handler="openDialog" />
  <AqlDialog v-model="dialogOpen" persistent title="Force Cancel Restock" icon="cancel" variant="negative" :subtitle="code"
    confirm-label="Force Cancel" confirm-color="negative" cancel-label="Go Back" :show-close="false"
    :disable-confirm="disableConfirm" :loading="saving || loading"
    :loading-label="saving ? 'Cancelling restock…' : 'Checking outlet stock…'"
    @confirm="confirm" @cancel="closeDialog">
    <div :class="`q-gutter-y-${ui.gutterFallback}`">
      <q-banner v-if="error || blocker" dense rounded class="bg-red-1 text-negative" role="alert">
        {{ error || blocker }}
      </q-banner>
      <div v-if="!loading && preview.skus.length" role="group" aria-label="Outlet stock by SKU">
        <AppList bordered item-key="sku" :items="preview.skus" :separator="true"
          :gutter="false" :item-bordered="false" :paginate="false" :clickable="false" :label="item => skuLabelText(item.sku)"
          :caption="item => `Outlet stock ${item.currentOutletStock} · Cancel quantity ${item.totalCancellingQty}`"
          :meta-layout="['label']" :meta-label="item => item.short ? 'Short' : ''" meta-color="negative" />
      </div>
      <ReasonField v-model="comment" :config="reasonFieldConfig" />
    </div>
  </AqlDialog>
</template>

<script setup>
import AppList from 'components/app/AppList.vue'
import AqlDialog from 'components/shared/AqlDialog.vue'
import ResourceActionItem from 'components/actions/ResourceActionItem.vue'
import { resolveFieldComponent } from 'src/_fields/useFieldResolver'
import { useRestockForceCancel } from 'src/_ui/AQL/composables/Operation/OutletRestocks/View/useRestockForceCancel'

defineOptions({ inheritAttrs: false })
const ReasonField = resolveFieldComponent('textarea', 'add')
const {
  ui, code, show, dialogOpen, comment, error, saving, loading, preview, blocker, disableConfirm, reasonFieldConfig,
  skuLabelText, openDialog, closeDialog, confirm
} = useRestockForceCancel()
</script>
