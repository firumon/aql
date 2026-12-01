<template>
  <q-banner v-if="editing && !ready && !loading" rounded class="bg-grey-2" role="status">
    {{ original ? 'Only active drafts with available order and item details can be edited.' : 'This receiving could not be loaded.' }}
  </q-banner>
</template>

<script setup>
import { useReceivingFormContext } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingFormContext'

const { editing, ready, loading, original } = useReceivingFormContext()
</script>
