import { computed, shallowRef, toValue } from 'vue'
import { decorateRow } from 'src/utils/appHelpers'
import { toDateOnly } from 'src/utils/dateHelpers'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { sortRecords } from 'src/utils/sortHelpers'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { useRFQResource } from 'src/_resource/Operation/RFQs/composables/useRFQResource'
import { SUPPLIER_CANCELLED, SUPPLIER_RESPONDED, supplierProgressLabel } from 'src/_resource/Operation/RFQs/composables/useRFQProgress'
import { useRFQRequirements } from 'src/_resource/Operation/RFQs/composables/useRFQRequirements'
import { useRFQSupplierResource } from 'src/_resource/Operation/RFQSuppliers/composables/useRFQSupplierResource'
import { RESOURCE_NAME, ITEMS_RESOURCE, useSupplierQuotationResource } from './useSupplierQuotationResource'
import {
  HEADER_FULFILLMENT_OPTIONS, RECEIVED, SELECTED, VERIFIED, canQuotationAction, isActiveRow, isItemAvoided, progressLabel, progressOf
} from './useSupplierQuotationProgress'
import { buildQuotationEvaluationNodes, readRequirementFulfillment } from './useSupplierQuotationPayload'
import { isQuotedItem, normalizeNumber } from './useSupplierQuotationTotals'

const STORAGE_KEY = 'aql:SupplierQuotations:evaluation'
const MONEY_COLUMNS = new Set(['RequirementPrice', 'RequirementExtraCharges', 'RequirementRefundableTaxAmount'])
const FULL_FIELDS = Object.keys(HEADER_FULFILLMENT_OPTIONS)
const EMPTY = Object.freeze([])
const NO_CHOICES = Object.freeze({})

const numberIn = (value, min, max) => {
  if (typeof value !== 'number' && !(typeof value === 'string' && value.trim())) return undefined
  const number = Number(value)
  return Number.isFinite(number) && number >= min && number <= max ? number : undefined
}

const currencyCode = value => String(value ?? '').trim().toUpperCase()
const fullQuote = row => row.ItemFulfillment === 'Yes' && row.QuantityFulfillment === 'Yes'
const canStage = (row, allowed) => {
  const action = progressOf(row) === SELECTED ? 'Deselect' : 'Select'
  return canQuotationAction(row, action) && allowed(action, RESOURCE_NAME, row)
}

const storageRead = (storage, key) => {
  try {
    const value = JSON.parse(storage?.getItem(key) || '{}')
    return value && typeof value === 'object' ? value : {}
  } catch { return {} }
}

const storageWrite = (storage, key, value) => {
  try {
    if (value === null) storage?.removeItem(key)
    else storage?.setItem(key, JSON.stringify(value))
  } catch {}
}

const browserStorage = () => {
  try { return globalThis.localStorage } catch { return null }
}

const activeCriteria = (requirements, overrides) => requirements.map(requirement => {
  const { column, type } = requirement
  const weight = numberIn(overrides.weights?.[column], 1, 10) ?? (Number(requirement.weight) || 0)
  if (type !== 'fixed') return { ...requirement, weight, monetary: MONEY_COLUMNS.has(column) }
  return {
    ...requirement, weight,
    options: requirement.options.map(option => ({
      ...option, points: numberIn(overrides.optionPoints?.[column]?.[option.name], 0, 10) ?? option.points
    }))
  }
})

const currencyConversion = (quotations, currency, overrides) => {
  const base = currencyCode(currency.baseCurrency.value?.code || currency.defaultCurrencyCode.value)
  const rates = new Map()
  const baseFactor = numberIn(currency.getCurrency(base)?.conversionFactor, Number.MIN_VALUE, Infinity) ?? 1
  for (const quotation of quotations) {
    const code = currencyCode(quotation.Currency)
    if (!code || code === base || rates.has(code)) continue
    const entry = currency.getCurrency(code)
    const defaultFactor = numberIn(entry?.conversionFactor, Number.MIN_VALUE, Infinity) ?? null
    const factor = numberIn(overrides.currencyFactors?.[code], Number.MIN_VALUE, Infinity) ?? defaultFactor
    rates.set(code, { code, name: entry?.name || code, defaultFactor, factor })
  }

  const convert = (value, unit) => {
    const amount = numberIn(value, -Infinity, Infinity)
    if (amount === undefined) return null
    const code = currencyCode(unit)
    if (code === base) return amount
    const factor = rates.get(code)?.factor
    return factor ? amount * factor / baseFactor : null
  }
  return { base, rates, convert }
}

function scaledPoints (value, bounds, order) {
  if (!Number.isFinite(value) || bounds.min === null) return 0
  const { min, max } = bounds
  if (min === max) {
    if (order === 'desc') return value <= min ? 10 : min > 0 ? 10 * min / value : 0
    return value >= max ? 10 : max > 0 ? Math.max(0, 10 * value / max) : 0
  }

  const lowerWins = order === 'desc'
  const best = lowerWins ? min : max
  const valueInRange = Math.max(min, Math.min(max, value))
  if (best <= 0 || min < 0) {
    return 10 * (lowerWins ? max - valueInRange : valueInRange - min) / (max - min)
  }
  if (lowerWins && value <= best) return 10
  const ratio = lowerWins ? best / value : value / best
  return Math.max(0, Math.min(10, 10 * ratio))
}

function evaluate (quotations, criteria, conversion, allowed) {
  const scaled = criteria.filter(entry => entry.type === 'scaled')
  const range = new Map(scaled.map(entry => [entry.column, { min: null, max: null }]))
  const quoteValues = quotations.map(row => {
    const answers = readRequirementFulfillment(row.RequirementFulfillment)
    const values = new Map(scaled.map(({ column }) => {
      const value = answers[column]?.value ?? null
      return [column, MONEY_COLUMNS.has(column) ? conversion.convert(value, row.Currency) : value]
    }))
    if (fullQuote(row)) {
      for (const [column, value] of values) {
        if (!Number.isFinite(value)) continue
        const bounds = range.get(column)
        bounds.min = bounds.min === null ? value : Math.min(bounds.min, value)
        bounds.max = bounds.max === null ? value : Math.max(bounds.max, value)
      }
    }
    return { row, answers, values }
  })
  const optionsByColumn = new Map(criteria.filter(entry => entry.type === 'fixed').map(({ column, options }) => [
    column, new Map(options.map(option => [option.name, numberIn(option.points, 0, 10) ?? 0]))
  ]))
  const weightTotal = criteria.reduce((sum, requirement) => sum + requirement.weight, 0)
  const quotes = quoteValues.map(({ row, answers, values }) => {
    const requirementPoints = Object.fromEntries(criteria.map(({ column, type, order }) => {
      const answer = answers[column]?.type === type ? answers[column] : null
      const option = answer?.option ?? null
      const value = answer?.value ?? null
      const convertedValue = values.get(column) ?? null
      const points = type === 'fixed' ? optionsByColumn.get(column).get(option) ?? 0 : scaledPoints(convertedValue, range.get(column), order)
      return [column, { type, option, value, convertedValue, note: answer?.note || '', points }]
    }))
    const sum = criteria.reduce((total, entry) => total + entry.weight * requirementPoints[entry.column].points, 0)
    return decorateRow(row, {
      requirementPoints, score: weightTotal ? 10 * sum / weightTotal : 0,
      originalTotal: normalizeNumber(row.TotalAmount),
      convertedTotal: conversion.convert(row.TotalAmount, row.Currency),
      baseCurrency: conversion.base, canStage: canStage(row, allowed)
    })
  })
  const bounds = Object.fromEntries(scaled.map(({ column, order }) => {
    const { min, max } = range.get(column)
    return [column, {
      min, max, minPoints: min === null ? null : scaledPoints(min, range.get(column), order),
      maxPoints: max === null ? null : scaledPoints(max, range.get(column), order)
    }]
  }))
  const ranked = sortRecords(quotes, [{ column: 'score', order: 'desc' }, { column: 'Code', order: 'asc' }])
  return { ranked, bounds }
}

export function useSupplierQuotationEvaluation (rfqCode, { storage = browserStorage(), storageScope = '' } = {}) {
  const { getRFQ, linesOf, suppliersOf, itemSummary } = useRFQResource()
  const { supplierOf } = useRFQSupplierResource()
  const { skuLabelOf } = useSkuResource()
  const { snapshot } = useRFQRequirements()
  const { quotationsOfRfq, quotationsItemsForRfqItem, quotationItemsOf } = useSupplierQuotationResource()
  const currency = useCurrencyResource()
  const { allowed } = useResourceConfig(RESOURCE_NAME)
  const { allowed: allowedItem } = useResourceConfig(ITEMS_RESOURCE)
  const rfq = computed(() => getRFQ(toValue(rfqCode)))
  const code = computed(() => String(toValue(rfqCode) ?? '').trim())
  const activeQuotes = computed(() => quotationsOfRfq(code.value).filter(isActiveRow))
  const quotations = computed(() => activeQuotes.value.filter(row => [VERIFIED, SELECTED].includes(progressOf(row))))
  const storageKey = computed(() => `${STORAGE_KEY}:${encodeURIComponent(storageScope)}:${encodeURIComponent(code.value)}`)
  const sessionOverrides = shallowRef(new Map())
  const fulfillmentFilters = shallowRef(new Map())
  const fulfillmentFilter = computed(() => fulfillmentFilters.value.get(code.value) ?? EMPTY)
  const setFulfillmentFilter = fields => {
    if (!code.value || !Array.isArray(fields)) return false
    const next = FULL_FIELDS.filter(field => fields.includes(field))
    fulfillmentFilters.value = new Map(fulfillmentFilters.value).set(code.value, next)
    return true
  }
  const draftSelection = shallowRef(new Map())
  const draftReview = shallowRef(new Map())
  const reviewChoices = computed(() => draftReview.value.get(code.value) ?? NO_CHOICES)
  const overrides = computed(() => sessionOverrides.value.get(storageKey.value) ?? storageRead(storage, storageKey.value))
  const defaults = computed(() => snapshot(rfq.value || {}).selected.filter(entry => entry.weight > 0))
  const criteria = computed(() => activeCriteria(defaults.value, overrides.value))
  const criteriaByColumn = computed(() => new Map(criteria.value.map(entry => [entry.column, entry])))
  const conversion = computed(() => currencyConversion(quotations.value, currency, overrides.value))
  const result = computed(() => evaluate(quotations.value, criteria.value, conversion.value, allowed))
  const rankedByCode = computed(() => new Map(result.value.ranked.map(row => [row.Code, row])))

  const save = value => {
    if (!code.value) return false
    sessionOverrides.value = new Map(sessionOverrides.value).set(storageKey.value, value || {})
    storageWrite(storage, storageKey.value, value)
    return true
  }
  const setWeight = (column, value) => {
    const weight = numberIn(value, 1, 10)
    return criteriaByColumn.value.has(column) && weight !== undefined &&
      save({ ...overrides.value, weights: { ...overrides.value.weights, [column]: weight } })
  }
  const setOptionPoints = (column, option, value) => {
    const points = numberIn(value, 0, 10)
    if (points === undefined || !criteriaByColumn.value.get(column)?.options?.some(entry => entry.name === option)) return false
    const entries = overrides.value.optionPoints
    return save({ ...overrides.value, optionPoints: { ...entries, [column]: { ...entries?.[column], [option]: points } } })
  }
  const setCurrencyFactor = (unit, value) => {
    const key = currencyCode(unit)
    const factor = numberIn(value, Number.MIN_VALUE, Infinity)
    return conversion.value.rates.has(key) && factor !== undefined &&
      save({ ...overrides.value, currencyFactors: { ...overrides.value.currencyFactors, [key]: factor } })
  }

  const selectedCodes = computed(() => {
    const staged = draftSelection.value.get(code.value)
    return new Set(result.value.ranked.filter(row => {
      const alreadySelected = progressOf(row) === SELECTED
      return row.canStage ? staged?.get(row.Code) ?? alreadySelected : alreadySelected
    }).map(row => row.Code))
  })
  const setSelected = (quotationCode, selected) => {
    if (!rankedByCode.value.get(quotationCode)?.canStage) return false
    if (selected && reviewChoices.value[quotationCode]?.reject) setReviewChoice(quotationCode, 'reject', false)
    const staged = new Map(draftSelection.value.get(code.value)).set(quotationCode, Boolean(selected))
    draftSelection.value = new Map(draftSelection.value).set(code.value, staged)
    return true
  }
  const selectedQuotations = computed(() => result.value.ranked.filter(row => selectedCodes.value.has(row.Code)))
  const avoidedByQuote = computed(() => Object.fromEntries(selectedQuotations.value
    .filter(row => row.PartialQuoting === 'Yes').map(row => [
      row.Code, reviewChoices.value[row.Code]?.avoided ?? quotationItemsOf(row.Code).filter(isItemAvoided).map(item => item.Code)
    ])))
  const rejectChoices = computed(() => result.value.ranked.flatMap(row => {
    if (progressOf(row) !== VERIFIED || selectedCodes.value.has(row.Code)) return []
    const choice = reviewChoices.value[row.Code]
    return [decorateRow(row, {
      canReject: allowed('Reject', RESOURCE_NAME, row),
      reject: choice?.reject === true, rejectionComment: choice?.rejectionComment ?? ''
    })]
  }))
  const setReviewChoice = (quotationCode, field, value, item) => {
    const row = rankedByCode.value.get(quotationCode)
    if (!row) return false
    const choice = { ...reviewChoices.value[quotationCode] }
    if (field === 'included') {
      if (!selectedCodes.value.has(quotationCode) || row.PartialQuoting !== 'Yes') return false
      if (!isQuotedItem(item) || item.SupplierQuotationCode !== quotationCode || !item.Code ||
        !allowedItem('update', ITEMS_RESOURCE, item)) return false
      const skipped = new Set(avoidedByQuote.value[quotationCode])
      if (value === true) skipped.delete(item.Code)
      else skipped.add(item.Code)
      choice.avoided = [...skipped]
    } else {
      if (progressOf(row) !== VERIFIED || selectedCodes.value.has(quotationCode) || !allowed('Reject', RESOURCE_NAME, row)) return false
      if (field === 'reject') choice.reject = value === true
      else if (field === 'rejectionComment') choice.rejectionComment = String(value ?? '')
      else return false
    }
    draftReview.value = new Map(draftReview.value).set(code.value, { ...reviewChoices.value, [quotationCode]: choice })
    return true
  }

  const compareRequirement = (column, selectedOptions) => {
    const requirement = criteriaByColumn.value.get(column)
    if (!requirement) return EMPTY
    const fixed = requirement.type === 'fixed'
    const options = fixed ? new Set(selectedOptions ?? requirement.options.map(entry => entry.name)) : null
    return result.value.ranked.flatMap(row => {
      const answer = row.requirementPoints[column]
      if (fixed && !options.has(answer.option)) return []
      return [decorateRow(row, { comparison: answer })]
    })
  }

  const compareItem = rfqItemCode => quotationsItemsForRfqItem(rfqItemCode).flatMap(item => {
    const quotation = rankedByCode.value.get(item.SupplierQuotationCode)
    if (!quotation || !selectedCodes.value.has(quotation.Code)) return []
    const rate = numberIn(item.Rate, 0, Infinity)
    return [decorateRow(quotation, {
      quotedItem: item, originalRate: rate ?? null, convertedRate: conversion.value.convert(rate, quotation.Currency)
    })]
  }).sort((a, b) => b.score - a.score || a.Code.localeCompare(b.Code))

  const lines = computed(() => linesOf(code.value))
  const itemReadiness = computed(() => {
    const quotesByCode = new Map(quotations.value.map(row => [row.Code, row]))
    return lines.value.map(line => {
      const quoteCodes = new Set()
      const quantity = numberIn(line.Quantity, 0, Infinity)
      let qtyFulfilled = false
      let qualityFulfilled = false
      let bestPrice = null
      const bestSuppliers = new Map()
      for (const item of quotationsItemsForRfqItem(line.Code)) {
        const quote = quotesByCode.get(item.SupplierQuotationCode)
        if (!quote) continue
        quoteCodes.add(quote.Code)
        if (['SAME', 'HIGH'].includes(item.QualityFulfillment)) qualityFulfilled = true
        const quotedQuantity = numberIn(item.Quantity, 0, Infinity)
        if (quantity !== undefined && quotedQuantity !== undefined && quotedQuantity >= quantity) qtyFulfilled = true
        const rate = numberIn(item.Rate, 0, Infinity)
        const price = conversion.value.convert(rate, quote.Currency)
        if (!Number.isFinite(price)) continue
        if (bestPrice === null || price < bestPrice) {
          bestPrice = price
          bestSuppliers.clear()
        }
        if (price === bestPrice) bestSuppliers.set(quote.SupplierCode, quote.$supplier?.Name || quote.SupplierCode)
      }
      const [firstSupplier = ''] = bestSuppliers.values()
      const bestPriceSupplier = bestSuppliers.size > 1 ? `${firstSupplier}, +${bestSuppliers.size - 1}` : firstSupplier
      return decorateRow(line, {
        quoted: quoteCodes.size ? 'Yes' : 'No', qtyFulfilled: qtyFulfilled ? 'Yes' : 'No',
        qualityFulfilled: qualityFulfilled ? 'Yes' : 'No', bestPrice, bestPriceSupplier, quoteCount: quoteCodes.size
      })
    })
  })
  const summary = computed(() => {
    const supplierRows = suppliersOf(code.value)
    const activeSuppliers = supplierRows.filter(row => isActiveRow(row) && progressOf(row) !== SUPPLIER_CANCELLED)
    const quoteLabelsBySupplier = new Map()
    for (const quote of quotationsOfRfq(code.value)) {
      if (!quote.RFQSupplierCode) continue
      if (!quoteLabelsBySupplier.has(quote.RFQSupplierCode)) quoteLabelsBySupplier.set(quote.RFQSupplierCode, [])
      quoteLabelsBySupplier.get(quote.RFQSupplierCode).push(progressLabel(quote.Progress))
    }
    return {
      rfq: rfq.value, requiredBy: rfq.value?.RequiredBy || '',
      sentDates: [...new Set(activeSuppliers.map(row => toDateOnly(row.SentDate)).filter(Boolean))].sort(),
      suppliers: activeSuppliers.length,
      supplierRows: supplierRows.map(row => {
        const progress = progressOf(row)
        return decorateRow(row, {
          supplierName: supplierOf(row)?.Name || row.SupplierCode,
          progressLabel: supplierProgressLabel(progress),
          cancelledComment: progress === SUPPLIER_CANCELLED ? row.ProgressCancelledComment : '',
          quotationProgressLabels: progress === SUPPLIER_RESPONDED ? quoteLabelsBySupplier.get(row.Code) ?? EMPTY : EMPTY
        })
      }),
      verified: quotations.value.filter(row => progressOf(row) === VERIFIED).length,
      selected: quotations.value.filter(row => progressOf(row) === SELECTED).length,
      unverifiedReceived: activeQuotes.value.filter(row => progressOf(row) === RECEIVED).length,
      items: itemSummary(lines.value)
    }
  })

  const review = computed(() => selectedQuotations.value.map(row => {
    const partial = row.PartialQuoting === 'Yes'
    const skipped = new Set(avoidedByQuote.value[row.Code])
    const items = quotationItemsOf(row.Code)
    const dates = [row.DeliveryDate, ...items.map(item => item.DeliveryDate)]
    return decorateRow(row, {
      requiredBy: rfq.value?.RequiredBy || '', deliveryDates: [...new Set(dates.map(toDateOnly).filter(Boolean))].sort(),
      quotedItems: items.map(item => {
        const sku = String(item.SKU ?? '').trim()
        const { primary } = skuLabelOf(sku)
        return decorateRow(item, {
          label: primary && primary !== sku ? `${sku}/${primary}` : sku,
          included: !skipped.has(item.Code), canUpdate: partial && !!item.Code && allowedItem('update', ITEMS_RESOURCE, item)
        })
      })
    })
  }))
  const reviewSummary = computed(() => {
    const covered = new Set()
    for (const quote of review.value) {
      for (const item of quote.quotedItems) if (item.included) covered.add(item.RFQItemCode)
    }
    const remaining = lines.value.filter(line => !covered.has(line.Code))
    return { coveredCount: lines.value.length - remaining.length, remaining }
  })
  const evaluationChoices = computed(() => {
    const reviewByCode = new Map(review.value.map(row => [row.Code, row]))
    return result.value.ranked.map(row => reviewByCode.get(row.Code) || row)
  })

  return {
    rfq, summary, lines, itemReadiness, criteria, selectedCodes, selectedQuotations, avoidedByQuote, rejectChoices,
    currencyRates: computed(() => [...conversion.value.rates.values()]),
    baseCurrency: computed(() => conversion.value.base),
    bounds: computed(() => result.value.bounds),
    fulfillmentFilter, setFulfillmentFilter,
    rankedQuotations: computed(() => result.value.ranked.filter(row => fulfillmentFilter.value.every(field => row[field] === 'Yes'))),
    evaluationChoices, review, reviewSummary,
    deselectedQuotations: computed(() => result.value.ranked.filter(row => progressOf(row) === SELECTED && !selectedCodes.value.has(row.Code))),
    submitNodes: computed(() => buildQuotationEvaluationNodes(quotations.value, selectedCodes.value, {
      avoidedByQuote: avoidedByQuote.value,
      rejectQuotes: Object.fromEntries(rejectChoices.value.filter(row => row.reject).map(row => [row.Code, row.rejectionComment]))
    })),
    setWeight, setOptionPoints, setCurrencyFactor, resetOverrides: () => save(null),
    setSelected, setReviewChoice, compareRequirement, compareItem
  }
}
