import { computed, toValue } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { resourceRow } from 'src/composables/resources/useResourceConfig'
import { decorateRow } from 'src/utils/appHelpers'
import { useRFQResource, RESOURCE_NAME as RFQS, SUPPLIERS_RESOURCE } from 'src/_resource/Operation/RFQs/composables/useRFQResource'
import { useRFQRequirements } from 'src/_resource/Operation/RFQs/composables/useRFQRequirements'
import { useProcurementResource } from 'src/_resource/Operation/Procurements/composables/useProcurementResource'
import { RESOURCE_NAME as PROCUREMENTS } from 'src/_resource/Operation/Procurements/composables/useProcurementPayload'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import { useTaxResource } from 'src/_resource/Master/Taxes/composables/useTaxResource'
import { RESOURCE_NAME, ITEMS_RESOURCE, useSupplierQuotationResource } from './useSupplierQuotationResource'
import { isEditable } from './useSupplierQuotationProgress'
import { isQuotedItem, lineTotal } from './useSupplierQuotationTotals'
import {
  buildQuotationItemRecord, syncQuotationDraftNodes,
  canCaptureOnRfq, canCaptureFromSupplier, toDateInputValue, validateQuotationDraft
} from './useSupplierQuotationPayload'

export { syncQuotationDraftNodes, validateQuotationDraft }
export { validUntilDateFromDays, validityDaysFromDate } from './useSupplierQuotationPayload'

const SECONDARY = [RFQS, SUPPLIERS_RESOURCE, PROCUREMENTS]
const LOCKED = 'Only an active received quotation can be changed.'
const EMPTY = Object.freeze([])
const DRAFT_GATE = 'QuotationDraftGate'

const formSources = () => {
  const source = useRecord()
  return source.remember('useSupplierQuotationForm:sources', () => {
    const { getRFQ, linesByRfq, suppliersByRfq } = useRFQResource()
    const { getProcurement } = useProcurementResource()
    const { snapshot } = useRFQRequirements()
    const activeRfqs = computed(() => source.enriched(RFQS).filter(canCaptureOnRfq))
    const supplierGroups = computed(() => new Map([...suppliersByRfq.value].map(([code, rows]) => {
      const suppliers = rows.filter(row => canCaptureFromSupplier(row, code))
        .map(row => source.enrich(SUPPLIERS_RESOURCE, row.Code) || row)
      return [code, { suppliers, byCode: new Map(suppliers.map(row => [row.Code, row])) }]
    })))
    const inputsFor = (record, quotation = null) => {
      const rfq = getRFQ(quotation?.RFQCode || record.RFQCode)
      return {
        rfq, sourceItems: linesByRfq.value.get(rfq?.Code) || EMPTY,
        requirements: snapshot(rfq || {}).selected.filter(entry => entry.weight > 0),
        supplierRow: supplierGroups.value.get(rfq?.Code)?.byCode.get(record.RFQSupplierCode) || null,
        procurement: getProcurement(rfq?.ProcurementCode)
      }
    }
    return { activeRfqs, supplierGroups, inputsFor }
  })
}

const refreshDraft = (api, actorName, original) => {
  const { inputsFor } = formSources()
  const record = api.getRecord(null, RESOURCE_NAME) || {}
  const items = api.getChildRows(ITEMS_RESOURCE, RESOURCE_NAME)
  const quotation = original && (useSupplierQuotationResource().getSupplierQuotation(original.Code) || original)
  const nodes = syncQuotationDraftNodes({ record, items, quotation, actorName, ...inputsFor(record, quotation) })
  const present = new Set(nodes.map(node => node.resource))
  for (const resource of SECONDARY) if (!present.has(resource)) api.removeNode(resource)

  const changed = nodes.filter(node => {
    if (node.valid === false) return true
    const live = api.useNode(node.resource).node.value
    return JSON.stringify(live.record) !== JSON.stringify(node.record || {}) ||
      JSON.stringify(live.children) !== JSON.stringify(node.children || []) ||
      JSON.stringify(live.records) !== JSON.stringify(node.records || [])
  })
  if (!changed.length) {
    api.setControls(DRAFT_GATE, '', RESOURCE_NAME)
    return
  }
  const result = api.applyNodes(changed)
  if (result.valid === false) for (const resource of SECONDARY) api.removeNode(resource)
  api.setControls(DRAFT_GATE, result.valid === false ? result.message : '', RESOURCE_NAME)
}

function attachDraftDerives (nodes, actorName, quotation) {
  if (nodes[0]?.valid === false) return nodes
  const refresh = (value, api) => refreshDraft(api, actorName, quotation)
  const derive = [{
    key: 'quotation:record', on: { resource: RESOURCE_NAME, record: true }, immediate: false, handler: refresh
  }, {
    key: 'quotation:items', on: { resource: RESOURCE_NAME, children: ITEMS_RESOURCE }, immediate: false, handler: refresh
  }]
  if (!quotation) derive.unshift({
    key: 'quotation:rfq', on: { resource: RESOURCE_NAME, record: 'RFQCode' }, immediate: false,
    handler: (value, api) => {
      api.setRecord('RFQSupplierCode', '', RESOURCE_NAME)
      api.setRecord('RequirementFulfillment', '', RESOURCE_NAME)
      api.updateResource(RESOURCE_NAME, { children: [{ resource: ITEMS_RESOURCE, records: [] }] })
      refresh(value, api)
    }
  })
  nodes[0].derive = derive
  return nodes
}

export function buildQuotationInitNodes ({ record = {}, items = [], actorName = '', quotation = null } = {}) {
  if (quotation) return buildQuotationEditInitNodes({ quotation, items: items.length ? items : undefined, actorName })
  const header = resourceRow(RESOURCE_NAME, { Date: toDateInputValue(), Username: actorName }, record)
  const nodes = syncQuotationDraftNodes({ record: header, items, actorName, ...formSources().inputsFor(header) })
  return attachDraftDerives(nodes, actorName)
}

export function buildQuotationEditInitNodes ({ quotation = null, items, actorName = '' } = {}) {
  if (!isEditable(quotation) || !quotation.Code) return [{ valid: false, message: LOCKED }]
  const saved = useSupplierQuotationResource()
  const nodes = syncQuotationDraftNodes({
    record: quotation, quotation, actorName,
    items: items ?? saved.quotationItemsOf(quotation.Code), ...formSources().inputsFor(quotation, quotation)
  })
  return attachDraftDerives(nodes, actorName, quotation)
}

export function useSupplierQuotationForm (record, items, quotation = null) {
  const { activeRfqs, supplierGroups, inputsFor } = formSources()
  const { getSupplierQuotation } = useSupplierQuotationResource()
  const { getSupplier } = useSupplierResource()
  const { activeTaxGroups } = useTaxResource()
  const original = computed(() => {
    const saved = toValue(quotation)
    return saved?.Code ? getSupplierQuotation(saved.Code) || saved : null
  })
  const inputs = computed(() => inputsFor(toValue(record) || {}, original.value))
  const supplierName = computed(() => {
    const supplier = original.value || inputs.value.supplierRow
    return supplier?.$supplier?.Name || getSupplier(supplier?.SupplierCode)?.Name || '—'
  })
  const quotedByCode = computed(() => new Map((toValue(items) || []).filter(isQuotedItem).map(row => [row.RFQItemCode, row])))
  const rfqItems = computed(() => inputs.value.sourceItems.map(row => {
    const quoted = quotedByCode.value.get(row.Code)
    const draft = quoted || buildQuotationItemRecord({}, { sourceItem: row, parentCode: original.value?.Code })
    const moqError = quoted?.MOQ == null || quoted.MOQ === '' ? '' : validateQuotationDraft({ moqItem: quoted })
    return decorateRow(row, { quoted, draft, moqError, lineAmount: quoted ? lineTotal(quoted) : null })
  }))

  return {
    activeRfqs, rfqItems, supplierName, activeTaxGroups,
    rfqSuppliers: computed(() => supplierGroups.value.get(inputs.value.rfq?.Code)?.suppliers || EMPTY),
    activeRequirements: computed(() => inputs.value.requirements),
    refresh: (api, actorName = '') => refreshDraft(api, actorName, original.value),
    validate: api => api?.getControls(DRAFT_GATE, '', RESOURCE_NAME) || validateQuotationDraft({
      ...inputs.value, record: toValue(record) || {}, items: toValue(items) || [], quotation: original.value
    })
  }
}
