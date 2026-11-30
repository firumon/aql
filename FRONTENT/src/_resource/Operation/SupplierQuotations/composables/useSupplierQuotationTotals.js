import { EXTRA_CHARGE_KEYS, isActiveRow } from './useSupplierQuotationProgress'

export function normalizeNumber (value) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function blankCharges () {
  return Object.fromEntries(EXTRA_CHARGE_KEYS.map(key => [key, 0]))
}

export function parseCharges (value) {
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value
    return Object.fromEntries(EXTRA_CHARGE_KEYS.map(key => [key, normalizeNumber(parsed?.[key])]))
  } catch {
    return blankCharges()
  }
}

export const stringifyCharges = charges => JSON.stringify(parseCharges(charges))

export const chargeBreakdown = value => Object.entries(parseCharges(value))
  .map(([key, amount]) => ({ key, amount }))
  .filter(entry => entry.amount !== 0)

const sumCharges = charges => Object.values(charges).reduce((sum, amount) => sum + amount, 0)
export const extraChargesTotal = value => sumCharges(parseCharges(value))

export const isQuotedItem = item => isActiveRow(item) && item._action !== 'deactivate' && Boolean(item.SKU)
export const lineTotal = (item = {}) => normalizeNumber(item.Quantity) * normalizeNumber(item.Rate)
export const itemSubtotal = (items = []) => items.reduce((sum, row) => sum + (isQuotedItem(row) ? lineTotal(row) : 0), 0)

export function quotationTotals (quotation = {}, items = []) {
  const SubtotalAmount = itemSubtotal(items)
  const DiscountAmount = normalizeNumber(quotation.DiscountAmount)
  const TaxAmount = normalizeNumber(quotation.TaxAmount)
  const RecoverableTaxAmount = normalizeNumber(quotation.RecoverableTaxAmount)
  const charges = parseCharges(quotation.ExtraChargesBreakup)
  const ExtraChargesBreakup = JSON.stringify(charges)
  const ExtraCharges = sumCharges(charges)
  const TotalAmount = SubtotalAmount - DiscountAmount + TaxAmount + ExtraCharges
  return { SubtotalAmount, DiscountAmount, TaxAmount, RecoverableTaxAmount, ExtraChargesBreakup, ExtraCharges, TotalAmount }
}

export const quotationTotal = (quotation, items) => quotationTotals(quotation, items).TotalAmount

const fulfillmentOf = (met, count) => !met ? 'No' : met === count ? 'Yes' : 'Partial'

export function quotationFulfillment (rfqItems = [], items = []) {
  if (!rfqItems.length) return { ItemFulfillment: '', QuantityFulfillment: '', DeliveryFulfillment: '', QualityFulfillment: '' }
  const required = new Map(rfqItems.filter(isActiveRow).map(row => [row.Code, row]))
  const quoted = new Map()
  for (const row of items) {
    if (isQuotedItem(row) && required.has(row.RFQItemCode)) quoted.set(row.RFQItemCode, row)
  }

  let quantityMet = 0
  let deliveryMet = 0
  let qualityMet = 0
  for (const [code, row] of quoted) {
    if (normalizeNumber(row.Quantity) >= normalizeNumber(required.get(code).Quantity)) quantityMet++
    if (row.DeliveryFulfillment === 'Yes') deliveryMet++
    if (row.QualityFulfillment === 'SAME' || row.QualityFulfillment === 'HIGH') qualityMet++
  }

  return {
    ItemFulfillment: required.size && quoted.size === required.size ? 'Yes' : 'No',
    QuantityFulfillment: quoted.size && quantityMet === quoted.size ? 'Yes' : 'No',
    DeliveryFulfillment: fulfillmentOf(deliveryMet, quoted.size),
    QualityFulfillment: fulfillmentOf(qualityMet, quoted.size)
  }
}

export function useSupplierQuotationTotals () {
  return {
    normalizeNumber, blankCharges, parseCharges, stringifyCharges, chargeBreakdown, extraChargesTotal,
    isQuotedItem, lineTotal, itemSubtotal, quotationTotal, quotationTotals, quotationFulfillment
  }
}
