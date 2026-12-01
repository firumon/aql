<template>
  <div v-if="visible" :class="gutterClass">
    <SectionDividerLabel label="Inspect Items" />
    <q-card flat bordered :class="ui.cardClass">
      <q-card-section v-if="!lines.length" :class="ui.emptyCaptionClass">There are no active purchase order lines.</q-card-section>
      <q-list v-else separator>
        <q-item v-for="line in lines" :key="line.code">
          <q-item-section :class="gutterClass">
            <div>
              <div class="row items-center" :class="colGutter">
                <div class="col" :class="ui.flexWrapTextClass">
                  <div class="text-subtitle2 text-weight-bold">{{ line.primary }}</div>
                  <div v-if="line.secondary && line.secondary !== line.primary" class="text-caption text-grey-7">
                    {{ line.secondary }}
                  </div>
                  <div class="text-caption" :class="line.liveRemaining < 0 ? 'text-warning' : 'text-grey-7'">
                    {{ line.remainingCaption }}
                  </div>
                </div>
                <div v-if="line.accepted" class="col-4 col-sm-3">
                  <NumberField header="Quantity" :record="line.accepted" :config="line.qtyConfig"
                    :model-value="line.accepted.Quantity" @update:model-value="updateEntry(line.accepted.key, 'Quantity', $event)" />
                </div>
              </div>
            </div>
            <div v-for="rejection in line.rejected" :key="rejection.key" :class="gutterClass">
              <q-separator />
              <div>
                <div class="row items-center" :class="colGutter">
                  <div class="col-10">
                    <div class="row" :class="colGutter">
                      <div class="col-5">
                        <NumberField header="Quantity" :record="rejection" :config="rejection.qtyConfig"
                          :model-value="rejection.Quantity" @update:model-value="updateEntry(rejection.key, 'Quantity', $event)" />
                      </div>
                      <div class="col-7">
                        <SelectField header="Resolution" :record="rejection" :config="rejection.resolutionConfig"
                          :model-value="rejection.Resolution" @update:model-value="updateEntry(rejection.key, 'Resolution', $event)" />
                      </div>
                      <div class="col-12">
                        <TextareaField header="Comment" :record="rejection" :config="rejection.commentConfig"
                          :model-value="rejection.Comment" @update:model-value="updateEntry(rejection.key, 'Comment', $event)" />
                      </div>
                    </div>
                  </div>
                  <div class="col-2 flex flex-center">
                    <q-btn flat round color="negative" icon="delete_outline" aria-label="Remove rejection"
                      @click="removeEntry(rejection.key)" />
                  </div>
                </div>
              </div>
            </div>
            <div>
              <q-btn flat no-caps icon="add" color="primary" label="Add Rejection" @click="addRejection(line.code)" />
            </div>
          </q-item-section>
        </q-item>
      </q-list>
      <q-banner v-for="row in orphaned" :key="row.key" rounded class="bg-orange-1">
        PO item {{ row.PurchaseOrderItemCode }} is no longer active.
        <template #action>
          <q-btn flat no-caps label="Remove entry" @click="removeEntry(row.key)" />
        </template>
      </q-banner>
    </q-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import SectionDividerLabel from 'components/shared/SectionDividerLabel.vue'
import { useReceivingFormContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingFormContext'

const props = defineProps({ step: Number, gutter: String })
const { ui, visible, gutterClass, lines, orphaned, addRejection, updateEntry, removeEntry, input } = useReceivingFormContext(props)
const colGutter = computed(() => `q-col-gutter-${props.gutter || ui.gutterFallback}`)
const NumberField = input('number')
const SelectField = input('select')
const TextareaField = input('textarea')
</script>
