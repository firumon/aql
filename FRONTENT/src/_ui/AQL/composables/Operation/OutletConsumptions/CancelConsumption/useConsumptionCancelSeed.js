import { onMounted, watch } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { useConsumptionCancelContext } from './useConsumptionCancelContext'
import {
  CONSUMPTION_CANCEL_CONTROL,
  buildConsumptionCancelInitNodes,
  consumptionCancelDerivations
} from 'src/_resource/Operation/OutletConsumptions/composables/useConsumptionCancel'

const NODE = 'OutletConsumptions'

const text = (value) => (value == null ? '' : String(value).trim())

export function useConsumptionCancelSeed () {
  const context = useConsumptionCancelContext()
  const { pageState, record, invoice, linkedRestocks, gate, sources } = context
  const { user } = useAuth()

  onMounted(() => {
    Object.values(sources).forEach((resource) => resource.reload())
  })

  watch(
    [record, () => gate.value.allowed, sources.returns.items, sources.consumptionItems.items, sources.outletMovements.items],
    () => {
      if (!pageState || pageState.meta.submitting) return

      const row = record.value
      if (!row || !text(row.Code)) return
      if (!gate.value.allowed) {
        pageState.resetForResource(NODE)
        return
      }

      const inputs = {
        record: row,
        invoice: invoice.value,
        restocks: linkedRestocks.value,
        returns: sources.returns.items.value,
        consumptionItems: sources.consumptionItems.items.value,
        outletMovements: sources.outletMovements.items.value,
        actorName: user.value?.name || user.value?.email || ''
      }

      const answered = Object.values(CONSUMPTION_CANCEL_CONTROL).reduce((kept, control) => {
        const value = pageState.getControls(control, null, NODE)
        if (value !== null) kept[control] = value === true
        return kept
      }, {})
      const keptReason = text(pageState.getRecord('ProgressCancelledComment', NODE))

      pageState.resetForResource(NODE)
      pageState.applyNodes(buildConsumptionCancelInitNodes({ ...inputs, ...answered, reason: keptReason }))
      pageState.derive(consumptionCancelDerivations(inputs))
    },
    { immediate: true }
  )

  return context
}
