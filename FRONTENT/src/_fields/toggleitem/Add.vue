<template>
  <div class="row items-center no-wrap q-col-gutter-x-sm">
    <div class="col">
      <div class="text-subtitle2 text-weight-medium">{{ title }}</div>
      <div v-if="description" class="text-caption text-grey-7">{{ description }}</div>
    </div>
    <div class="col-auto">
      <q-toggle v-model="model" :color="color" :disable="disable" v-bind="toggleAttrs" />
    </div>
  </div>
  <div v-if="$slots.default?.().some(hasContent)" class="q-mt-sm">
    <slot />
  </div>
</template>

<script setup>
import { Comment, Fragment, Text, computed } from 'vue'

defineOptions({ name: 'FieldToggleitemAdd', inheritAttrs: false })

const model = defineModel({ default: null })

const props = defineProps({
  record: { type: Object, default: () => ({}) },
  config: { type: Object, default: () => ({}) },
  header: { type: String, default: '' }
})

const title = computed(() => props.config?.label ?? props.config?.title ?? props.header ?? '')
const description = computed(() => props.config?.caption ?? props.config?.description ?? '')
const color = computed(() => props.config?.color || 'primary')
const disable = computed(() => props.config?.disable === true)

const toggleAttrs = computed(() => {
  const { label, title: _t, caption, description: _d, color: _c, disable: _x, ...rest } = props.config || {}
  return rest
})

function hasContent (node) {
  if (node.type === Fragment) return node.children?.some(hasContent)
  return node.type !== Comment && (node.type !== Text || node.children.trim())
}
</script>
