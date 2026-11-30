import { computed } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { useRecord } from 'src/composables/resources/useRecord'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { toDateOnly } from 'src/utils/dateHelpers'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import { useProcurementResource } from 'src/_resource/Operation/Procurements/composables/useProcurementResource'
import { RESOURCE_NAME as RFQS, useRFQResource } from 'src/_resource/Operation/RFQs/composables/useRFQResource'
import { isActiveRow as isActiveRFQ, isCancelled as isCancelledRFQ } from 'src/_resource/Operation/RFQs/composables/useRFQProgress'
import {
  RESOURCE_NAME as RECEIVINGS, usePOReceivingResource
} from 'src/_resource/Operation/POReceivings/composables/usePOReceivingResource'
import {
  RESOURCE_NAME as QUOTATIONS, ITEMS_RESOURCE as QUOTATION_ITEMS, useSupplierQuotationResource
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationResource'
import {
  isActiveRow as isActiveQuote, progressOf as quoteProgress, CANCELLED as QUOTE_CANCELLED
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationProgress'
import { RESOURCE_NAME, ITEMS_RESOURCE, usePurchaseOrderResource } from './usePurchaseOrderResource'
import { parseCodes } from './usePurchaseOrderProgress'
import { usePurchaseOrderRequirements, serializePurchaseOrderRequirements } from './usePurchaseOrderRequirements'
import {
  buildPurchaseOrderCreateChainNodes, buildPurchaseOrderEditChainNodes, coveredRFQs, orderedQuantitiesByRFQItem,
  mergeQuotationItems, purchaseOrderDefaults, purchaseOrderDraftErrors, selectOrderQuotations, sourceCodesOf,
  validatePurchaseOrderDraft
} from './usePurchaseOrderPayload'
import { isActiveOrderItem, normalizeNumber, sumQuotationFinancials } from './usePurchaseOrderTotals'

const GATE = 'purchaseOrderDraftGate'
const SIDES = 'purchaseOrderSideNodes'
const QUOTE_CODES = 'quotationCodes'
const CLOSE_CODES = 'closeRFQCodes'
const ADJUST_FINANCIALS = 'adjustFinancials'
const FINANCIAL_KEYS = Object.keys(sumQuotationFinancials())
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right)
const readRecord = api => api.getRecord(null, RESOURCE_NAME) || {}
const readItems = api => api.getChildRows(ITEMS_RESOURCE, RESOURCE_NAME)
const control = (api, key, fallback = '') => api.getControls(key, fallback, RESOURCE_NAME)
const setControl = (api, key, value) => {
  if (!same(control(api, key), value)) api.setControls(key, value, RESOURCE_NAME)
}

export function usePurchaseOrderSources () {
  const records = useRecord()
  return records.remember('usePurchaseOrderSources', () => {
    const quoteConfig = useResourceConfig(QUOTATIONS)
    const receivingConfig = useResourceConfig(RECEIVINGS)
    const quotations = useSupplierQuotationResource()
    const orders = usePurchaseOrderResource()
    const { getSku } = useSkuResource()
    const { activeChoices, getSupplier } = useSupplierResource()
    const { defaultCurrencyCode } = useCurrencyResource()
    const { getProcurement } = useProcurementResource()
    const { getRFQ, linesOf } = useRFQResource()
    const { receivingsOfOrder } = usePOReceivingResource()
    const requirements = usePurchaseOrderRequirements()
    const base = {
      getQuote: quotations.getSupplierQuotation, itemsOfQuote: quotations.quotationItemsOf,
      getQuoteItem: code => records.recordBy(QUOTATION_ITEMS, 'Code', code),
      getSku, getRFQ, getProcurement, itemsOfRFQ: linesOf, receivingsOf: receivingsOfOrder,
      requiredHeaders: name => useResourceConfig(name).requiredHeaders.value,
      prefillTerms: (quotes, rfqs) => requirements.prefill(quotes, requirements.termsOf(rfqs)),
      activeOrders: () => orders.activeOrders.value, savedItemsByCode: orders.savedItemsByCode,
      isActiveSupplier: code => {
        const supplier = getSupplier(code)
        return Boolean(supplier && (supplier.Status || 'Active') === 'Active')
      },
      supplierCurrency: code => getSupplier(code)?.Currency || defaultCurrencyCode.value,
      hasUpstreamProcurementUse: code => records.indexOf(QUOTATIONS, 'ProcurementCode').get(code)?.some(row =>
        isActiveQuote(row) && quoteProgress(row) !== QUOTE_CANCELLED) || records.indexOf(RFQS, 'ProcurementCode').get(code)?.some(row =>
        isActiveRFQ(row) && !isCancelledRFQ(row)),
      get canReadQuotes () { return quoteConfig.allowed('read') },
      get canReadReceivings () { return receivingConfig.allowed('read') }
    }
    const ordered = computed(() => base.canReadQuotes
      ? orderedQuantitiesByRFQItem(orders.activeOrders.value, orders.orderItemsOf, base.getQuoteItem) : new Map())
    const availableBySupplier = computed(() => {
      const grouped = new Map()
      if (!base.canReadQuotes) return grouped
      for (const quote of quotations.activeQuotations.value) {
        if (!selectOrderQuotations(quote.SupplierCode, quote.Code, base).length) continue
        if (!grouped.has(quote.SupplierCode)) grouped.set(quote.SupplierCode, [])
        grouped.get(quote.SupplierCode).push(quote)
      }
      return grouped
    })
    const suppliers = computed(() => {
      const available = availableBySupplier.value
      return available.size ? [...activeChoices.value].sort((a, b) => Number(available.has(b.value)) - Number(available.has(a.value)))
        : activeChoices.value
    })
    Object.assign(base, { orderedQuantities: () => ordered.value, availableBySupplier, suppliers })
    return base
  })
}

function syncSelection (api, source, actorName, previous = '') {
  const record = readRecord(api)
  const current = purchaseOrderDefaults(record, control(api, QUOTE_CODES), source, actorName)
  const priorQuote = source.canReadQuotes ? source.getQuote(parseCodes(previous)[0]) : null
  const prior = purchaseOrderDefaults({ SupplierCode: priorQuote?.SupplierCode || record.SupplierCode }, previous, source, actorName)
  const warehouse = record.ShipToWarehouseCode && record.ShipToWarehouseCode !== prior.header.ShipToWarehouseCode
    ? record.ShipToWarehouseCode : current.header.ShipToWarehouseCode
  const deliveryDate = record.ExpectedDeliveryDate && record.ExpectedDeliveryDate !== prior.header.ExpectedDeliveryDate
    ? record.ExpectedDeliveryDate : current.header.ExpectedDeliveryDate
  api.setRecord(null, {
    ...current.links, ShipToWarehouseCode: warehouse, ExpectedDeliveryDate: deliveryDate,
    DiscountAmount: current.header.DiscountAmount, TaxAmount: current.header.TaxAmount,
    RecoverableTaxAmount: current.header.RecoverableTaxAmount, ExtraChargesBreakup: current.header.ExtraChargesBreakup,
    Requirements: current.header.Requirements
  }, RESOURCE_NAME)
  api.updateResource(RESOURCE_NAME, { children: [{ resource: ITEMS_RESOURCE, records: current.items }] })
  setControl(api, ADJUST_FINANCIALS, false)
}

function nextNodes (api, context) {
  const record = readRecord(api)
  const items = readItems(api)
  const { source, order, savedItems, actorName, actorRole, canApproveOnCreate } = context
  if (order) return buildPurchaseOrderEditChainNodes({ order, record, items, savedItems, source, draft: true })
  return buildPurchaseOrderCreateChainNodes({
    record, items, source, actorName, actorRole, canApproveOnCreate, draft: true,
    quotationCodes: control(api, QUOTE_CODES), approveOnCreate: control(api, 'approveOnCreate', false),
    internalNote: control(api, 'internalNote'), closeRFQCodes: parseCodes(control(api, CLOSE_CODES))
  })
}

function syncDraft (api, context) {
  const nodesForDraft = nextNodes(api, context)
  if (nodesForDraft[0]?.valid === false) {
    setControl(api, GATE, nodesForDraft[0].message)
    return
  }
  const primary = nodesForDraft.find(node => node.resource === RESOURCE_NAME)
  const sideNodes = nodesForDraft.filter(node => node !== primary)

  const previous = control(api, SIDES, [])
  const addresses = sideNodes.map(({ resource, role, actions }) => ({
    resource, role, action: actions?.[0]?.action || ''
  }))
  const activeAddresses = new Set(addresses.map(address => JSON.stringify(address)))
  const removed = previous.filter(address => !activeAddresses.has(JSON.stringify(address)))
  for (const { resource, role, action } of removed) {
    if (action) api.setActions(action, null, resource, role)
    else api.removeNode(resource, role)
  }

  const nodes = sideNodes.filter(node => node.actions
    ? !same(api.getActions(node.actions[0].action, null, node.resource, node.role), node.actions[0].data)
    : !same(api.getRecord(null, node.resource, node.role), node.record))
  const current = readRecord(api)
  const fields = new Set([...Object.keys(current), ...Object.keys(primary.record)])
  const recordChanged = [...fields].some(key => !same(current[key], primary.record[key]))
  if (recordChanged || !same(readItems(api), primary.children[0].records)) nodes.unshift(primary)
  const result = nodes.length ? api.applyNodes(nodes) : { valid: true }

  if (!result.valid) {
    for (const { resource, role, action } of addresses) {
      if (action) api.setActions(action, null, resource, role)
      else api.removeNode(resource, role)
    }
  }
  setControl(api, SIDES, result.valid ? addresses : [])
  setControl(api, GATE, result.valid ? '' : result.message)
}

function attachDerives (nodes, context, controls) {
  if (nodes[0]?.valid === false) return nodes
  const primary = nodes.find(node => node.resource === RESOURCE_NAME)
  const date = primary.record.ExpectedDeliveryDate
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) primary.record.ExpectedDeliveryDate = toDateOnly(date)
  const refresh = (value, api) => syncDraft(api, context)
  const derive = (key, on, handler = refresh) => ({
    key: 'purchaseOrder:' + key, on: { resource: RESOURCE_NAME, ...on }, handler, immediate: false
  })
  primary.controls = {
    ...controls,
    [SIDES]: nodes.filter(node => node !== primary)
      .map(({ resource, role, actions }) => ({ resource, role, action: actions?.[0]?.action || '' }))
  }
  primary.derive = [
    derive('record', { record: true }),
    derive('items', { children: ITEMS_RESOURCE })
  ]
  if (!context.order) {
    primary.derive.unshift(
      derive('supplier', { record: 'SupplierCode' }, (value, api) => {
        if (control(api, QUOTE_CODES)) setControl(api, QUOTE_CODES, '')
        else api.setRecord('Currency', context.source.supplierCurrency(value), RESOURCE_NAME)
        refresh(value, api)
      }),
      derive('quotations', { control: QUOTE_CODES }, (value, api, previous) => {
        syncSelection(api, context.source, context.actorName, previous)
        refresh(value, api)
      }),
      ...['approveOnCreate', 'internalNote', CLOSE_CODES].map(key => derive(key, { control: key }))
    )
  }
  return nodes
}

export function buildPurchaseOrderInitNodes ({ record = {}, quotationCodes = record.SupplierQuotationCodes || '', actorName, actorRole,
  approveOnCreate, closeRFQCodes = [], internalNote = '' } = {}) {
  const source = usePurchaseOrderSources()
  const { allowed } = useResourceConfig(RESOURCE_NAME)
  const { user } = useAuth()
  const actor = actorName ?? user.value?.name ?? ''
  const role = actorRole ?? user.value?.role ?? ''
  const canApproveOnCreate = allowed('Approve')
  const approved = canApproveOnCreate && (approveOnCreate ?? true)
  const context = { source, actorName: actor, actorRole: role, canApproveOnCreate }
  const nodes = buildPurchaseOrderCreateChainNodes({
    record, quotationCodes, source, actorName: actor, actorRole: role, canApproveOnCreate, approveOnCreate: approved,
    closeRFQCodes, internalNote, draft: true
  })
  return attachDerives(nodes, context, { [QUOTE_CODES]: quotationCodes, approveOnCreate: approved, internalNote,
    [CLOSE_CODES]: closeRFQCodes })
}

export function buildPurchaseOrderEditInitNodes ({ order, items } = {}) {
  const orders = usePurchaseOrderResource()
  const source = usePurchaseOrderSources()
  order = orders.getPurchaseOrder(order?.Code) || order
  const savedItems = orders.savedItemsByCode(order?.Code)
  const context = { source, order, savedItems }
  return attachDerives(buildPurchaseOrderEditChainNodes({ order, items, savedItems, source, draft: true }), context, {})
}

export function usePurchaseOrderForm (api, order = null) {
  const source = usePurchaseOrderSources()
  const { allowed } = useResourceConfig(RESOURCE_NAME)
  const quotes = computed(() => source.availableBySupplier.value.get(readRecord(api).SupplierCode) || [])
  const quoteCodes = () => control(api, QUOTE_CODES)
  const validationInputs = () => ({
    order, record: readRecord(api), items: readItems(api), quotationCodes: quoteCodes(), source
  })
  const offer = computed(() => {
    if (order || !source.canReadQuotes || !parseCodes(quoteCodes()).length) return []
    const { rfqs } = purchaseOrderDefaults(readRecord(api), quoteCodes(), source)
    return coveredRFQs({ rfqs, items: readItems(api), source })
  })
  const activeItems = computed(() => readItems(api).filter(isActiveOrderItem))
  const errors = computed(() => purchaseOrderDraftErrors(validationInputs()))
  const linkedCodes = computed(() => [...new Set(parseCodes(order
    ? order.SupplierQuotationCodes || order.SupplierQuotationCode : quoteCodes()))])
  const linkedQuotes = computed(() => {
    if (!source.canReadQuotes) return []
    return order ? linkedCodes.value.map(source.getQuote).filter(Boolean)
      : selectOrderQuotations(readRecord(api).SupplierCode, quoteCodes(), source)
  })
  const baseline = computed(() => {
    const quotations = linkedQuotes.value
    if (!quotations.length || quotations.length !== linkedCodes.value.length) return null
    return { items: mergeQuotationItems(quotations, source), financials: sumQuotationFinancials(quotations) }
  })
  const financialChanges = computed(() => {
    if (!baseline.value) return { draft: false, saved: false }
    const [draft, saved] = [readRecord(api), order].map(row =>
      Boolean(row && !same(sumQuotationFinancials([row]), baseline.value.financials)))
    return { draft, saved }
  })
  const canAdjustFinancials = computed(() => {
    if (linkedCodes.value.length > 1 || financialChanges.value.draft) return true
    const items = baseline.value?.items
    if (!items?.length) return false
    const [expected, actual] = [items, activeItems.value].map(rows => rows
      .map(row => JSON.stringify([sourceCodesOf(row).sort(), normalizeNumber(row.Quantity)])).sort())
    return !same(expected, actual)
  })
  const adjustFinancials = computed(() => control(api, ADJUST_FINANCIALS, financialChanges.value.saved))
  const hasFinancialErrors = computed(() => Object.keys(errors.value).some(key => FINANCIAL_KEYS.includes(key.split('.')[0])))
  return {
    quotes, rfqCloseOffer: offer, activeItems, errors, canAdjustFinancials, adjustFinancials, hasFinancialErrors,
    canReadQuotes: computed(() => source.canReadQuotes),
    canApproveOnCreate: computed(() => !order && allowed('Approve')),
    setSkuQuantities: quantities => {
      const existing = new Map(activeItems.value.map(row => [row.SKU, row]))
      const rows = Object.entries(quantities).map(([SKU, Quantity]) => ({ ...existing.get(SKU), SKU, Quantity }))
      api.updateResource(RESOURCE_NAME, { children: [{ resource: ITEMS_RESOURCE, records: rows }] })
    },
    validate: step => validatePurchaseOrderDraft(validationInputs(), step) || control(api, GATE)
  }
}
