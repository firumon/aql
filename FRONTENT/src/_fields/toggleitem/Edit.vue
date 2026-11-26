<template>
  <Add v-model="model" :record="record" :config="config" :header="header">
    <template v-if="$slots.default" #default>
      <slot />
    </template>
  </Add>
</template>

<script setup>
import Add from './Add.vue'

defineOptions({ name: 'FieldToggleitemEdit', inheritAttrs: false })

const model = defineModel({ default: null })

defineProps({
  record: { type: Object, default: () => ({}) },
  config: { type: Object, default: () => ({}) },
  header: { type: String, default: '' }
})
</script>
