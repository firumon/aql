import { useTaxResource } from 'src/_resource/Master/Taxes/composables/useTaxResource'

const DEFAULT_BREAKUP = { freight: 0, commission: 0, handling: 0, other: 0 }

const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

const round2 = (v) => Math.round((num(v) + Number.EPSILON) * 100) / 100

export function normalizeTaxInclusive (value) {
  if (typeof value === 'boolean') return value
  return String(value || '').trim().toUpperCase() === 'TRUE'
}

export function parseExtraChargesBreakup (value) {
  if (!value) return { ...DEFAULT_BREAKUP }
  let parsed = value
  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value)
    } catch {
      return { ...DEFAULT_BREAKUP }
    }
  }
  if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_BREAKUP }
  return {
    freight: Math.max(0, num(parsed.freight)),
    commission: Math.max(0, num(parsed.commission)),
    handling: Math.max(0, num(parsed.handling)),
    other: Math.max(0, num(parsed.other))
  }
}

export function serializeExtraChargesBreakup (breakup) {
  const b = parseExtraChargesBreakup(breakup)
  return JSON.stringify(b)
}

export function sumExtraCharges (breakup) {
  const b = parseExtraChargesBreakup(breakup)
  return round2(b.freight + b.commission + b.handling + b.other)
}

export function parseTaxDetails (value) {
  if (!value) return []
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

export function calculatePurchaseLine (line = {}, taxInclusive = false) {
  const { calculateLineTax } = useTaxResource()
  const inclusive = normalizeTaxInclusive(taxInclusive)
  const price = Math.max(0, num(line.Rate))
  const quantity = Math.max(0, num(line.Quantity))
  const discount = Math.max(0, num(line.DiscountAmount))
  const taxCode = String(line.TaxCode || '').trim()

  const res = calculateLineTax({
    price,
    quantity,
    discount,
    taxCode,
    taxInclusive: inclusive,
    discountTaxPolicy: 'PRE_TAX'
  })

  return {
    subtotal: round2(res.subtotal),
    TaxableAmount: round2(res.taxableAmount),
    TaxAmount: round2(res.totalTax),
    LineTotal: round2(res.grossAmount),
    breakdown: Array.isArray(res.breakdown) ? res.breakdown : []
  }
}

export function purchaseTotalOf (purchase) {
  if (!purchase) return 0
  return Math.max(0, round2(
    num(purchase.TotalTaxableAmount) + num(purchase.TaxAmount) - num(purchase.DiscountAmount) + num(purchase.ExtraCharges)
  ))
}

export function calculatePurchaseTotals ({
  items = [],
  discountAmount = 0,
  extraChargesBreakup = null,
  extraCharges = null,
  taxInclusive = false
} = {}) {
  const inclusive = normalizeTaxInclusive(taxInclusive)
  const headerDiscount = Math.max(0, num(discountAmount))
  const computedExtra = extraChargesBreakup != null
    ? sumExtraCharges(extraChargesBreakup)
    : Math.max(0, round2(extraCharges))

  let subtotalSum = 0
  let taxableSum = 0
  let taxSum = 0
  const taxMap = new Map()

  const lineResults = (Array.isArray(items) ? items : []).map((item) => {
    if (!item || item._action === 'deactivate' || String(item.Status || 'Active').trim() === 'Inactive') return null
    const calc = calculatePurchaseLine(item, inclusive)
    subtotalSum += calc.subtotal
    taxableSum += calc.TaxableAmount
    taxSum += calc.TaxAmount

    if (calc.breakdown.length) {
      for (const b of calc.breakdown) {
        const code = String(b.code || item.TaxCode || '').trim()
        if (!code) continue
        const prev = taxMap.get(code) || {
          TaxCode: code,
          TaxName: String(b.name || code),
          TaxableAmount: 0,
          TaxAmount: 0
        }
        prev.TaxableAmount = round2(prev.TaxableAmount + num(b.base))
        prev.TaxAmount = round2(prev.TaxAmount + num(b.amount))
        taxMap.set(code, prev)
      }
    } else if (item.TaxCode && calc.TaxAmount > 0) {
      const code = String(item.TaxCode).trim()
      const prev = taxMap.get(code) || {
        TaxCode: code,
        TaxName: code,
        TaxableAmount: 0,
        TaxAmount: 0
      }
      prev.TaxableAmount = round2(prev.TaxableAmount + calc.TaxableAmount)
      prev.TaxAmount = round2(prev.TaxAmount + calc.TaxAmount)
      taxMap.set(code, prev)
    }

    return calc
  })

  const SubtotalAmount = round2(subtotalSum)
  const TotalTaxableAmount = round2(taxableSum)
  const TaxAmount = round2(taxSum)
  const ExtraCharges = round2(computedExtra)
  const totalAmount = purchaseTotalOf({ TotalTaxableAmount, TaxAmount, DiscountAmount: headerDiscount, ExtraCharges })
  const TaxDetails = JSON.stringify(Array.from(taxMap.values()))

  return {
    lines: lineResults,
    SubtotalAmount,
    TotalTaxableAmount,
    TaxAmount,
    TaxDetails,
    ExtraCharges,
    totalAmount
  }
}

export function usePurchaseTotals () {
  return {
    normalizeTaxInclusive,
    parseExtraChargesBreakup,
    serializeExtraChargesBreakup,
    sumExtraCharges,
    parseTaxDetails,
    calculatePurchaseLine,
    calculatePurchaseTotals,
    purchaseTotalOf
  }
}
