import { parseProcurementRequirementJson } from 'src/_resource/Operation/Procurements/composables/useProcurementRequirements'
import { EXTRA_CHARGE_KEYS, isActiveRow } from './usePurchaseOrderProgress'

const FINANCIAL_FIELDS = ['DiscountAmount', 'TaxAmount', 'RecoverableTaxAmount']

export function normalizeNumber (value) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function parseExtraChargesBreakup (value) {
  const charges = typeof value === 'string' ? parseProcurementRequirementJson(value) : value
  return Object.fromEntries(EXTRA_CHARGE_KEYS.map(key => [key, normalizeNumber(charges?.[key])]))
}

export const serializeExtraChargesBreakup = value => JSON.stringify(parseExtraChargesBreakup(value))
export const sumExtraCharges = value => Object.values(parseExtraChargesBreakup(value)).reduce((sum, charge) => sum + charge, 0)
export const lineTotal = row => normalizeNumber(row?.Quantity) * normalizeNumber(row?.Rate)
export const isActiveOrderItem = row => isActiveRow(row) && row._action !== 'deactivate'

export function computeTotals (order = {}, items = []) {
  const SubtotalAmount = items.reduce((sum, row) => sum + (isActiveOrderItem(row) ? lineTotal(row) : 0), 0)
  const [DiscountAmount, TaxAmount, RecoverableTaxAmount] = FINANCIAL_FIELDS.map(key => normalizeNumber(order[key]))
  const ExtraChargesBreakup = serializeExtraChargesBreakup(order.ExtraChargesBreakup)
  const ExtraCharges = sumExtraCharges(order.ExtraChargesBreakup)
  const TotalAmount = SubtotalAmount - DiscountAmount + TaxAmount + ExtraCharges
  return { SubtotalAmount, DiscountAmount, TaxAmount, RecoverableTaxAmount, ExtraChargesBreakup, ExtraCharges, TotalAmount }
}

export function sumQuotationFinancials (quotations = []) {
  const totals = { DiscountAmount: 0, TaxAmount: 0, RecoverableTaxAmount: 0 }
  const charges = parseExtraChargesBreakup()
  for (const quote of quotations) {
    for (const key of FINANCIAL_FIELDS) totals[key] += normalizeNumber(quote[key])
    const amounts = parseExtraChargesBreakup(quote.ExtraChargesBreakup)
    for (const key of EXTRA_CHARGE_KEYS) charges[key] += amounts[key]
  }
  return { ...totals, ExtraChargesBreakup: JSON.stringify(charges) }
}
