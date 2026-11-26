import { computed } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import {
  getProcurementRequirements, parseProcurementRequirementJson
} from 'src/_resource/Operation/Procurements/composables/useProcurementRequirements'
import { useRFQRequirements } from 'src/_resource/Operation/RFQs/composables/useRFQRequirements'
import {
  readRequirementFulfillment
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationPayload'
import { RESOURCE_NAME } from './usePurchaseOrderResource'

const text = value => String(value ?? '').trim()

function readTerm (term) {
  if (term?.type === 'fixed') {
    const options = Array.isArray(term.options) ? term.options : [term.option]
    return { type: 'fixed', options: [...new Set(options.filter(option => typeof option === 'string').map(text).filter(Boolean))] }
  }
  if (term?.type !== 'scaled') return null
  const value = text(term.value) && Number.isFinite(Number(term.value)) ? Number(term.value) : null
  const note = text(term.note)
  return note ? { type: 'scaled', value, note } : { type: 'scaled', value }
}

export function parsePurchaseOrderRequirements (value) {
  const terms = typeof value === 'string' ? parseProcurementRequirementJson(value) : value
  if (!terms || typeof terms !== 'object' || Array.isArray(terms)) return {}
  return Object.fromEntries(Object.entries(terms).flatMap(([column, term]) => {
    const parsed = column.startsWith('Requirement') && readTerm(term)
    return parsed ? [[column, parsed]] : []
  }))
}

export const serializePurchaseOrderRequirements = value => JSON.stringify(parsePurchaseOrderRequirements(value))

export function prefillPurchaseOrderRequirements (definitions, quotations = [], rfqTerms = []) {
  const terms = {}
  const byColumn = new Map(definitions.map(definition => [definition.column, definition]))
  for (const term of rfqTerms) {
    if (byColumn.get(term.column)?.type === term.type) {
      terms[term.column] = readTerm({ type: term.type, option: term.option, value: term.value, note: term.note })
    }
  }
  for (const quote of quotations) {
    const answers = readRequirementFulfillment(quote.RequirementFulfillment)
    for (const [column, answer] of Object.entries(answers)) {
      if (byColumn.get(column)?.type !== answer.type) continue
      const term = readTerm(answer)
      const current = terms[column]
      if (term.type === 'fixed') {
        terms[column] = readTerm({ ...term, options: [...(current?.options || []), ...term.options] })
      } else {
        terms[column] = readTerm({ ...term, value: current?.value ?? term.value, note: current?.note || term.note })
      }
    }
  }
  return terms
}

export function setPurchaseOrderRequirement (value, definition, change) {
  const terms = parsePurchaseOrderRequirements(value)
  const { column, type } = definition
  if (!column?.startsWith('Requirement') || !['fixed', 'scaled'].includes(type)) return serializePurchaseOrderRequirements(terms)
  if (change === false) delete terms[column]
  else terms[column] = readTerm({ ...terms[column], ...change, type })
  return serializePurchaseOrderRequirements(terms)
}

export function usePurchaseOrderRequirements () {
  const source = useRecord()
  return source.remember('usePurchaseOrderRequirements', () => {
    const { config } = useResourceConfig(RESOURCE_NAME)
    const { snapshot } = useRFQRequirements()
    const catalogue = computed(() => getProcurementRequirements(config.value, 'PORequirements'))
    return {
      catalogue,
      termsOf: rfqs => rfqs.flatMap(rfq => snapshot(rfq).selected),
      prefill: (quotations, rfqTerms) => prefillPurchaseOrderRequirements(catalogue.value, quotations, rfqTerms)
    }
  })
}
