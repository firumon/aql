import { useAuth } from 'src/composables/core/useAuth'
import { useRecord } from 'src/composables/resources/useRecord'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { editability } from 'src/_resource/Operation/OutletConsumptions/composables/useConsumptionProgress'

const RESOURCE = 'OutletConsumptions'
const INVOICES = 'OutletConsumptionInvoices'
const MOVEMENTS = 'OutletMovements'

export function useConsumptionEditAccess () {
  const { user } = useAuth()
  const records = useRecord()
  const consumptionConfig = useResourceConfig(RESOURCE)
  const invoiceConfig = useResourceConfig(INVOICES)
  const movementConfig = useResourceConfig(MOVEMENTS)

  const actorInputs = () => ({
    userId: user.value?.id,
    actorName: user.value?.name,
    canCreateInvoice: invoiceConfig.allowed('create') === true,
    invoices: records.rows(INVOICES)
  })

  const editAccess = (record, inputs = actorInputs()) => {
    const gate = editability(record, inputs)
    if (!gate.allowed) return gate
    if (!consumptionConfig.allowed('update', RESOURCE, record) || !movementConfig.allowed('create')) {
      return { allowed: false, reason: 'You do not have access to save this edit and its stock changes.' }
    }
    if (!consumptionConfig.resourceHeaders.value.includes('EditHistory') ||
      !movementConfig.resourceHeaders.value.includes('Notes') ||
      !movementConfig.resourceHeaders.value.includes('ReferenceItemCode')) {
      return { allowed: false, reason: 'Edit history and stock notes are not ready yet.' }
    }
    if (!inputs.actorName) return { allowed: false, reason: 'Your name could not be loaded.' }
    return gate
  }

  return { editAccess, actorInputs }
}
