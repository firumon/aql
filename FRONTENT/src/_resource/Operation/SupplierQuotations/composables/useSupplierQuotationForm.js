import { computed, toValue } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { resourceRow, useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { decorateRow } from 'src/utils/appHelpers'
import { useRFQResource, RESOURCE_NAME as RFQS, SUPPLIERS_RESOURCE } from 'src/_resource/Operation/RFQs/composables/useRFQResource'
import { useRFQRequirements } from 'src/_resource/Operation/RFQs/composables/useRFQRequirements'
import { useProcurementResource } from 'src/_resource/Operation/Procurements/composables/useProcurementResource'
import { RESOURCE_NAME as PROCUREMENTS } from 'src/_resource/Operation/Procurements/composables/useProcurementPayload'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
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
    const { activeChoices, getSupplier } = useSupplierResource()
    const { snapshot } = useRFQRequirements()
    const { allowed } = useResourceConfig(RFQS)
    const canReadRFQs = computed(() => allowed('read'))
    const activeRfqs = computed(() => canReadRFQs.value ? source.enriched(RFQS).filter(canCaptureOnRfq) : EMPTY)
    const supplierGroups = computed(() => new Map([...suppliersByRfq.value].map(([code, rows]) => {
      const suppliers = rows.filter(row => canCaptureFromSupplier(row, code))
        .map(row => source.enrich(SUPPLIERS_RESOURCE, row.Code) || row)
      return [code, { suppliers, byCode: new Map(suppliers.map(row => [row.Code, row])) }]
    })))
    const inputsFor = (record, quotation = null) => {
      const rfqCode = quotation?.RFQCode || record.RFQCode
      const rfq = rfqCode && canReadRFQs.value ? getRFQ(rfqCode) : null
      return {
        rfq, sourceItems: rfq ? linesByRfq.value.get(rfq.Code) || EMPTY : EMPTY,
        requirements: rfq ? snapshot(rfq).selected.filter(entry => entry.weight > 0) : EMPTY,
        supplierRow: rfq ? supplierGroups.value.get(rfq.Code)?.byCode.get(record.RFQSupplierCode) || null : null,
        supplier: !rfqCode ? getSupplier(record.SupplierCode) : null,
        procurement: rfq ? getProcurement(rfq.ProcurementCode) : null
      }
    }
    return { activeRfqs, supplierGroups, inputsFor, canReadRFQs, activeChoices, getSupplier }
  })
}

const refreshDraft = (api, actorName, original, actorRole = '') => {
  const { inputsFor } = formSources()
  const record = api.getRecord(null, RESOURCE_NAME) || {}
  const items = api.getChildRows(ITEMS_RESOURCE, RESOURCE_NAME)
  const quotation = original && (useSupplierQuotationResource().getSupplierQuotation(original.Code) || original)
  const nodes = syncQuotationDraftNodes({
    record, items, quotation, actorName, actorRole, ...inputsFor(record, quotation),
    verifyOnCreate: api.getControls('verifyOnCreate', false, RESOURCE_NAME),
    verificationComment: api.getControls('verificationComment', '', RESOURCE_NAME)
  })
  const present = new Set(nodes.map(node => node.resource))
  for (const resource of SECONDARY) if (!present.has(resource)) api.removeNode(resource)

  const changed = nodes.filter(node => {
    if (node.valid === false) return true
    const live = api.useNode(node.resource).node.value
    return JSON.stringify(live.record) !== JSON.stringify(node.record || {}) ||
      (node.resource === RESOURCE_NAME && JSON.stringify(items) !== JSON.stringify(node.children?.[0]?.records || [])) ||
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

function attachDraftDerives (nodes, actorName, quotation, actorRole = '', verifyOnCreate = false) {
  if (nodes[0]?.valid === false) return nodes
  const primary = nodes.find(node => node.resource === RESOURCE_NAME)
  const refresh = (value, api) => refreshDraft(api, actorName, quotation, actorRole)
  const derive = [{
    key: 'quotation:record', on: { resource: RESOURCE_NAME, record: true }, immediate: false, handler: refresh
  }, {
    key: 'quotation:items', on: { resource: RESOURCE_NAME, children: ITEMS_RESOURCE }, immediate: false, handler: refresh
  }]
  if (!quotation) derive.unshift({
    key: 'quotation:rfq', on: { resource: RESOURCE_NAME, record: 'RFQCode' }, immediate: false,
    handler: (value, api) => {
      api.setRecord('RFQSupplierCode', '', RESOURCE_NAME)
      api.setRecord('SupplierCode', '', RESOURCE_NAME)
      api.setRecord('RequirementFulfillment', '', RESOURCE_NAME)
      api.setControls('QuotationMOQOverrides', {}, RESOURCE_NAME)
      api.updateResource(RESOURCE_NAME, { children: [{ resource: ITEMS_RESOURCE, records: [] }] })
      refresh(value, api)
    }
  }, {
    key: 'quotation:supplier', on: { resource: RESOURCE_NAME, record: 'SupplierCode' }, immediate: false,
    handler: (value, api) => {
      if (!api.getRecord('RFQCode', RESOURCE_NAME)) {
        const supplierCurrency = formSources().getSupplier(value)?.Currency
        if (supplierCurrency) api.setRecord('Currency', supplierCurrency, RESOURCE_NAME)
      }
      refresh(value, api)
    }
  }, ...['verifyOnCreate', 'verificationComment'].map(control => ({
    key: 'quotation:' + control, on: { resource: RESOURCE_NAME, control }, immediate: false, handler: refresh
  })))
  if (!quotation) primary.controls = { verifyOnCreate, verificationComment: '' }
  primary.derive = derive
  return nodes
}

export function buildQuotationInitNodes ({ record = {}, items = [], actorName = '', actorRole = '', quotation = null } = {}) {
  if (quotation) return buildQuotationEditInitNodes({ quotation, items: items.length ? items : undefined, actorName })
  const header = resourceRow(RESOURCE_NAME, { Date: toDateInputValue(), Username: actorName }, record)
  const verifyOnCreate = useResourceConfig(RESOURCE_NAME).allowed('Verify')
  const nodes = syncQuotationDraftNodes({
    record: header, items, actorName, actorRole, verifyOnCreate, ...formSources().inputsFor(header)
  })
  return attachDraftDerives(nodes, actorName, null, actorRole, verifyOnCreate)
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
  const { activeRfqs, supplierGroups, inputsFor, canReadRFQs, activeChoices, getSupplier } = formSources()
  const { getSupplierQuotation } = useSupplierQuotationResource()
  const { getSku, skuLabelOf } = useSkuResource()
  const { activeTaxGroups } = useTaxResource()
  const original = computed(() => {
    const saved = toValue(quotation)
    return saved?.Code ? getSupplierQuotation(saved.Code) || saved : null
  })
  const inputs = computed(() => inputsFor(toValue(record) || {}, original.value))
  const supplierName = computed(() => {
    const supplier = original.value || inputs.value.supplierRow || toValue(record)
    return supplier?.$supplier?.Name || getSupplier(supplier?.SupplierCode)?.Name || supplier?.SupplierCode || '—'
  })
  const quotedByCode = computed(() => new Map((toValue(items) || []).filter(isQuotedItem).map(row => [row.RFQItemCode || row.SKU, row])))
  const rfqItems = computed(() => inputs.value.sourceItems.map(row => {
    const quoted = quotedByCode.value.get(row.Code)
    const draft = quoted || buildQuotationItemRecord({}, { sourceItem: row, parentCode: original.value?.Code })
    const moqError = quoted?.MOQ == null || quoted.MOQ === '' ? '' : validateQuotationDraft({ moqItem: quoted })
    return decorateRow(row, { quoted, draft, moqError, lineAmount: quoted ? lineTotal(quoted) : null })
  }))
  const directItems = computed(() => [...quotedByCode.value.values()].map(row => ({
    Code: row.SKU, SKU: row.SKU, UOM: row.UOM, primary: skuLabelOf(row.SKU).primary, draft: row,
    moqError: validateQuotationDraft({ moqItem: row }), lineAmount: lineTotal(row)
  })))

  return {
    activeRfqs, rfqItems, directItems, supplierName, activeTaxGroups, canReadRFQs, masterSuppliers: activeChoices,
    rfqSuppliers: computed(() => inputs.value.rfq ? supplierGroups.value.get(inputs.value.rfq.Code)?.suppliers || EMPTY : EMPTY),
    activeRequirements: computed(() => inputs.value.requirements),
    setSkuQuantities: (api, quantities) => {
      const rows = Object.entries(quantities).flatMap(([SKU, Quantity]) => {
        const current = quotedByCode.value.get(SKU)
        if (current) {
          const MOQ = current.MOQ === current.Quantity ? Quantity : current.MOQ
          return [{ ...current, Quantity, MOQ }]
        }
        const sku = getSku(SKU)
        return sku ? [buildQuotationItemRecord({ SKU, UOM: sku.uom, Quantity, Rate: 0 }, { defaultTaxCode: sku.taxCode })] : []
      })
      api.updateResource(RESOURCE_NAME, { children: [{ resource: ITEMS_RESOURCE, records: rows }] })
    },
    validate: api => api?.getControls(DRAFT_GATE, '', RESOURCE_NAME) || validateQuotationDraft({
      ...inputs.value, record: toValue(record) || {}, items: toValue(items) || [], quotation: original.value
    })
  }
}
