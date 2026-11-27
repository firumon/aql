import { batchRef } from 'src/utils/appHelpers'
import { useAuth } from 'src/composables/core/useAuth'
import { useConsumptionIndex } from './useConsumptionIndex'
import { resourceRow } from 'src/composables/resources/useResourceConfig'
import {
  toNumber,
  soldRowsOf,
  returnRowsOf,
  creditsInvoice,
  priceOf
} from './useConsumptionStock'
import {
  consumptionItemRow,
  consumptionItemRestorationLines
} from 'src/_resource/Operation/OutletConsumptionItems/composables/useConsumptionItemPayload'
import {
  buildReturnBulkCreateNodes,
  buildReturnInvoiceAdjustmentLinkedNodes
} from 'src/_resource/Operation/OutletReturns/composables/useReturnPayload'
import { calculateConsumptionInvoice } from './useConsumptionInvoice'
import { buildInvoiceDocumentNodes } from 'src/_resource/Operation/OutletConsumptionInvoices/composables/useInvoicePayload'
import { PENDING_INVOICE_GENERATION, INVOICE_GENERATED } from './useConsumptionProgress'

import { stampFields } from 'src/utils/workflowStamp'
import {
  OFF_THE_SHELF,
  ONTO_THE_SHELF,
  OUTLET_REFERENCE,
  OUTLET_ROLE,
  DEFAULT_STORAGE,
  outletMovementsNode,
  outletMovementRowsFor,
  restorableOutletMovementLines
} from 'src/_resource/Operation/OutletMovements/composables/useOutletMovementPayload'
const CONSUMPTIONS = 'OutletConsumptions'
const CONSUMPTION_ITEMS = 'OutletConsumptionItems'
const INVOICES = 'OutletConsumptionInvoices'
const INVOICE_ITEMS = 'OutletConsumptionInvoiceItems'
const OUTLET_MOVEMENTS = 'OutletMovements'

export const CONSUMPTION_REF_PATH = `${CONSUMPTIONS}.latest.code`

const text = (value) => (value == null ? '' : String(value).trim())
const asRow = (value) => (value && typeof value === 'object' ? value : {})
const asList = (value) => (Array.isArray(value) ? value : [])
const todayISO = () => new Date().toISOString().slice(0, 10)
const dateOf = (form) => text(asRow(form).Date) || todayISO()

export { consumptionItemRow }

function plannedVisitCodeFor (outletCode) {
  const code = text(outletCode)
  if (!code) return ''
  const { auditByOutlet } = useConsumptionIndex()
  return text(auditByOutlet.value.get(code)?.plannedToday?.Code)
}

export function consumptionCompositeNode (form = {}, lines = [], options = {}) {
  const { user } = useAuth()
  const { actorName = '', extra = {}, generateInvoice = null } = options
  const seed = { ...asRow(form), ...asRow(extra) }
  const submitting = generateInvoice !== null
  const invoiced = generateInvoice === true

  const stamp = submitting
    ? {
        Progress: invoiced ? INVOICE_GENERATED : PENDING_INVOICE_GENERATION,
        ...stampFields(
          invoiced ? 'ProgressInvoiceGenerated' : 'ProgressPendingInvoiceGeneration',
          actorName,
          invoiced
            ? 'Consumption recorded; invoice generated in the same submission.'
            : 'Consumption recorded; invoice generation pending.')
      }
    : {}

  const record = resourceRow(CONSUMPTIONS, {
    Username: user.value?.name || '',
    Date: todayISO(),
    Progress: PENDING_INVOICE_GENERATION,
    Status: 'Active'
  }, form, extra, {
    OutletVisitCode: text(seed.OutletVisitCode) || plannedVisitCodeFor(text(seed.OutletCode)),
    ...stamp
  })

  return {
    resource: CONSUMPTIONS,
    record,
    children: [{ resource: CONSUMPTION_ITEMS, records: asList(lines).map((child) => consumptionItemRow(child)) }],
    permissions: { create: 'You are not allowed to record a consumption.' },
    ...(submitting ? { reload: [CONSUMPTIONS, CONSUMPTION_ITEMS] } : {})
  }
}

export function buildConsumptionMovementsNode (form = {}, countRows = [], consumptionRef = null) {
  const entry = asRow(form)
  const sold = soldRowsOf(countRows)
  if (!sold.length) return null

  return outletMovementsNode(sold.map((row) => ({
    StorageName: row.StorageName,
    SKU: row.SKU,
    Quantity: row.SoldQty
  })), {
    outletCode: entry.OutletCode,
    role: OUTLET_ROLE.SALE,
    direction: OFF_THE_SHELF,
    referenceType: OUTLET_REFERENCE.CONSUMPTION,
    referenceCode: consumptionRef || batchRef(CONSUMPTION_REF_PATH),
    movementDate: dateOf(entry)
  })
}

export function restorableConsumptionLines (consumption = {}, sources = {}) {
  const record = asRow(consumption)
  const code = text(record.Code)
  if (!code) return []

  const referenceType = OUTLET_REFERENCE.CONSUMPTION
  const movements = outletMovementRowsFor(asList(sources.movements), referenceType, code)
  if (movements.length) {
    return restorableOutletMovementLines(movements, referenceType, code)
  }
  return consumptionItemRestorationLines(code, asList(sources.items), DEFAULT_STORAGE)
}

export function buildConsumptionReversalMovementsNode (consumption = {}, sources = {}) {
  const record = asRow(consumption)
  const lines = restorableConsumptionLines(record, sources)
  if (!lines.length) return null

  return outletMovementsNode(lines.map((line) => ({
    StorageName: line.storageName,
    SKU: line.sku,
    Quantity: line.qty
  })), {
    outletCode: record.OutletCode,
    direction: ONTO_THE_SHELF,
    referenceType: OUTLET_REFERENCE.CONSUMPTION,
    referenceCode: record.Code
  })
}

export function buildReturnsNodes (form = {}, countRows = [], metaOf = () => ({}), options = {}) {
  const entry = asRow(form)
  const rows = returnRowsOf(countRows)
  if (!rows.length) return []

  const priceListCode = text(options.priceListCode)
  const movementDate = dateOf(entry)

  const lines = rows.map((row) => {
    const meta = asRow(metaOf(row.SKU))
    return {
      form: {
        OutletCode: text(entry.OutletCode),
        Date: movementDate,
        Username: text(entry.Username),
        SKU: text(row.SKU),
        Qty: Math.abs(toNumber(row.ReturnQty)),
        StorageName: text(row.StorageName) || DEFAULT_STORAGE,
        Reason: text(meta.Reason) || 'DAMAGE',
        ReasonComment: text(meta.ReasonComment),
        SourceInvoiceCode: text(meta.SourceInvoiceCode),
        InvoiceAdjustmentRequired: creditsInvoice(meta),
        WarehouseActionRequired: meta.WarehouseActionRequired === true,
        WarehouseCode: meta.WarehouseActionRequired === true ? text(meta.WarehouseCode) : ''
      },
      resolvedPrice: meta.Price === null || meta.Price === undefined || meta.Price === ''
        ? (priceOf(row.SKU, priceListCode) ?? 0)
        : toNumber(meta.Price)
    }
  })

  const built = buildReturnBulkCreateNodes({
    lines,
    actorName: text(entry.Username),
    movementDate
  })

  return built
}

export function buildReturnAdjustmentNodes (returnRows = [], invoiceRef = null) {
  const built = buildReturnInvoiceAdjustmentLinkedNodes({
    returnRows,
    invoiceCode: invoiceRef || batchRef(`${INVOICES}.latest.code`)
  })
  return built
}

export function buildInvoiceNodes (form = {}, soldLines = [], options = {}) {
  const entry = asRow(form)
  const priceListCode = text(options.priceListCode)

  const invoice = calculateConsumptionInvoice({
    lines: soldLines,
    priceListCode,
    discountType: options.discountType,
    discountValue: options.discountValue,
    returnDeduction: options.returnDeduction,
    calculateLineTax: options.calculateLineTax,
    ...(typeof options.resolvePrice === 'function' ? { resolvePrice: options.resolvePrice } : {})
  })

  if (!invoice.lines.length) return []

  const built = buildInvoiceDocumentNodes({
    invoice,
    outletCode: text(entry.OutletCode),
    username: text(entry.Username),
    priceListCode,
    invoiceDate: dateOf(entry),
    dueDate: options.dueDate,
    consumptionRef: batchRef(CONSUMPTION_REF_PATH),
    markConsumptions: [],
    returnCodes: options.returnCodes,
    linkReturnRows: null,
    actorName: text(options.actorName),
    comment: text(options.invoiceComment) || 'Invoice generated during consumption submission.'
  })

  return built
}

export function useConsumptionPayload () {
  return {
    CONSUMPTION_REF_PATH,
    restorableConsumptionLines,
    buildConsumptionReversalMovementsNode,
    stampFields,
    consumptionCompositeNode,
    consumptionItemRow,
    buildConsumptionMovementsNode,
    buildReturnsNodes,
    buildReturnAdjustmentNodes,
    buildInvoiceNodes
  }
}

export { calculateConsumptionInvoice, groupTaxDetails, invoiceItemOf } from './useConsumptionInvoice'

export { stampFields }
