import { computed, inject, nextTick, onScopeDispose, reactive, ref, shallowReactive, watch, watchEffect } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { humanizeString } from 'src/utils/appHelpers'
import { addDays, daysFromToday, toDateOnly } from 'src/utils/dateHelpers'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import { useTaxResource } from 'src/_resource/Master/Taxes/composables/useTaxResource'
import { useWarehouseResource } from 'src/_resource/Master/Warehouses/composables/useWarehouseResource'
import { RESOURCE_NAME as PROCUREMENTS } from 'src/_resource/Operation/Procurements/composables/useProcurementPayload'
import {
  buildPurchaseOrderEditInitNodes, buildPurchaseOrderInitNodes, usePurchaseOrderForm, usePurchaseOrderSources
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderForm'
import {
  isAcceptedQuotationItem, mergeQuotationItems, selectOrderQuotations, sourceCodesOf
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderPayload'
import { chargeLabel, isEditable, parseCodes } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderProgress'
import {
  parsePurchaseOrderRequirements, setPurchaseOrderRequirement, usePurchaseOrderRequirements
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderRequirements'
import { ITEMS_RESOURCE, RESOURCE_NAME } from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderResource'
import {
  lineTotal, parseExtraChargesBreakup, serializeExtraChargesBreakup
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderTotals'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

const FINANCIALS = [
  { key: 'DiscountAmount', label: 'Discount' },
  { key: 'TaxAmount', label: 'Tax' },
  { key: 'RecoverableTaxAmount', label: 'Recoverable Tax' }
]
const TOTALS = [{ key: 'SubtotalAmount', label: 'Subtotal' }, ...FINANCIALS, { key: 'ExtraCharges', label: 'Extra Charges' }]
const sessions = shallowReactive(new WeakMap())

export const purchaseOrderWizard = {
  persist: false,
  contents: [
    'OrderQuotations', 'SelectedItemsSummary', 'OrderSetup',
    'OrderItemEntries', 'OrderFinancials', 'OrderAmountSummary',
    'OrderTerms', 'OrderReviewDetails', 'OrderReviewItems', 'OrderReviewTotals', 'OrderReviewTerms',
    'OrderApproval', 'OrderRFQClose'
  ],
  PropsContent: ({ gutter }) => ({ gutter }),
  PropsOrderQuotations: { step: 1 },
  PropsSelectedItemsSummary: { step: 1 },
  PropsOrderSetup: { step: 1 },
  PropsOrderItemEntries: { step: 2 },
  PropsOrderFinancials: { step: 2 },
  PropsOrderAmountSummary: { step: 2 },
  PropsOrderTerms: { step: 3 },
  PropsOrderReviewDetails: { step: 4 },
  PropsOrderReviewItems: { step: 4 },
  PropsOrderReviewTotals: { step: 4 },
  PropsOrderReviewTerms: { step: 4 },
  PropsOrderApproval: { step: 4 },
  PropsOrderRFQClose: { step: 4 }
}

export function mountPurchaseOrderForm ({ pageState, resourceRecord, resourceConfig, routeInfo }, editing = false) {
  const { user } = useAuth()
  const { allowed } = resourceConfig
  const { resourceHeaders: itemHeaders } = useResourceConfig(ITEMS_RESOURCE)
  const source = usePurchaseOrderSources()
  const { _C, activeCurrencies: currencies } = useCurrencyResource()
  const { getSupplier } = useSupplierResource()
  const { getWarehouse, warehouseOptions } = useWarehouseResource()
  const { getSku, skuLabelText } = useSkuResource()
  const { activeTaxGroups: taxOptions, getTax } = useTaxResource()
  const { catalogue } = usePurchaseOrderRequirements()

  const record = computed(() => pageState.getRecord(null, RESOURCE_NAME) || {})
  const code = computed(() => routeInfo.value?.code)
  const original = computed(() => {
    const order = editing ? resourceRecord.record.value : null
    return order?.Code === code.value ? order : null
  })
  const canWrite = computed(() => editing
    ? Boolean(isEditable(original.value) && allowed('update', RESOURCE_NAME, original.value))
    : allowed('create', RESOURCE_NAME))
  const canRead = name => allowed('read', name)
  const canReadItems = computed(() => editing && canRead(ITEMS_RESOURCE))
  const savedItems = computed(() => canReadItems.value && original.value ? source.savedItemsByCode(code.value) : null)
  const form = computed(() => usePurchaseOrderForm(pageState, original.value))
  const seeded = ref(false)
  const loading = computed(() => editing && resourceRecord.loading.value)
  const touched = reactive(new Set())
  const stepOneAttempted = ref(false)
  const shownTermErrors = reactive(new Set())
  const declinedRFQs = reactive(new Set())

  const seed = () => {
    if (seeded.value || !canWrite.value || loading.value || (editing && !savedItems.value?.size)) return
    const actorName = user.value?.name || user.value?.email || ''
    const nodes = editing ? buildPurchaseOrderEditInitNodes({ order: original.value })
      : buildPurchaseOrderInitNodes({ actorName, actorRole: user.value?.role })
    // Keep the procurement slot before the order if all quotation links are cleared.
    if (!editing) pageState.initResource(PROCUREMENTS)
    seeded.value = pageState.applyNodes(nodes).valid === true
  }
  watch(code, () => {
    seeded.value = false
    touched.clear()
    stepOneAttempted.value = false
    shownTermErrors.clear()
    declinedRFQs.clear()
    pageState.resetForResource(RESOURCE_NAME)
    seed()
  }, { immediate: true })
  if (editing) watch([resourceRecord.record, canWrite, loading, savedItems], seed)
  else watch(canWrite, seed)

  const step = computed(() => pageState.meta.currentStep || 1)
  const working = computed(() => canWrite.value && seeded.value && !pageState.meta.submitting)
  const set = (key, value) => {
    if (!working.value) return
    if (step.value === 1) touched.add(key)
    pageState.setRecord(key, value ?? '', RESOURCE_NAME)
  }
  const control = (key, fallback) => computed(() => pageState.getControls(key, fallback, RESOURCE_NAME))
  const setControl = (key, value) => {
    if (working.value) pageState.setControls(key, value ?? '', RESOURCE_NAME)
  }
  const quotationCodes = computed(() => parseCodes(editing
    ? record.value.SupplierQuotationCodes || record.value.SupplierQuotationCode
    : pageState.getControls('quotationCodes', '', RESOURCE_NAME)))
  const direct = computed(() => !quotationCodes.value.length)
  const quoteRows = computed(() => {
    if (!form.value.canReadQuotes.value) return []
    const checked = new Set(quotationCodes.value)
    if (editing) return quotationCodes.value.map(code => ({ code, label: code, currency: record.value.Currency }))
    return form.value.quotes.value.map(quote => {
      const items = source.itemsOfQuote(quote.Code).filter(isAcceptedQuotationItem)
      const caption = items.slice(0, 2).map(row => [skuLabelText(row.SKU), row.Quantity, row.UOM].filter(Boolean).join(' '))
      if (items.length > 2) caption.push('+' + (items.length - 2) + ' more')
      return {
        code: quote.Code, label: [quote.Code, toDateOnly(quote.Date)].filter(Boolean).join(' · '),
        currency: quote.Currency, caption: caption.join(', '), checked: checked.has(quote.Code),
        disabled: Boolean(checked.size && !checked.has(quote.Code) && quote.Currency !== record.value.Currency)
      }
    })
  })
  const toggleQuote = (row, checked) => {
    if (editing || row.disabled) return
    const codes = quotationCodes.value.filter(code => code !== row.code)
    if (checked) codes.push(row.code)
    setControl('quotationCodes', codes.join(','))
  }

  const errors = computed(() => form.value.errors.value)
  const stepOneErrors = computed(() => stepOneAttempted.value ? errors.value
    : Object.fromEntries([...touched].map(key => [key, errors.value[key]])))
  const deliveryDays = computed(() => {
    if (errors.value.ExpectedDeliveryDate) return null
    const days = daysFromToday(record.value.ExpectedDeliveryDate)
    return Number.isFinite(days) ? days : null
  })
  const setDeliveryDays = value => {
    if (value == null || value === '') return set('ExpectedDeliveryDate', '')
    const days = Number(value)
    if (Number.isFinite(days)) set('ExpectedDeliveryDate', toDateOnly(addDays(new Date(), Math.max(0, Math.round(days)))))
  }
  const money = (amount, showSymbol = true) => _C(amount, showSymbol, record.value.Currency, record.value.Currency)
  const displayLine = row => {
    const tax = getTax(row.TaxCode)?.name || row.TaxCode
    const qtyLabel = [row.Quantity, row.UOM].filter(value => value != null && value !== '').join(' ')
    const rate = money(row.Rate)
    return {
      row, key: row.Code || sourceCodesOf(row).join(',') || row.SKU, name: skuLabelText(row.SKU),
      sku: row.SKU, productName: getSku(row.SKU)?.productName || row.SKU,
      taxMeta: [tax, row.SupplierItemCode].filter(Boolean).join(' · '),
      qtyLabel, rate, qtyRate: `\u2066\u2068${qtyLabel}\u2069 × \u2068${money(row.Rate, false)}\u2069\u2069`,
      total: `\u2068${money(lineTotal(row))}\u2069`
    }
  }
  const selectedItems = computed(() => {
    const rows = editing ? form.value.activeItems.value : mergeQuotationItems(selectOrderQuotations(
      record.value.SupplierCode, quotationCodes.value.join(','), source
    ), source)
    return rows.map(displayLine)
  })
  const itemRows = computed(() => form.value.activeItems.value.map((row, index) => ({
    ...displayLine(row), error: errors.value['Items.' + index], quantityError: errors.value['Items.' + index + '.Quantity'],
    rateError: errors.value['Items.' + index + '.Rate']
  })))
  const skuQuantities = computed(() => Object.fromEntries(form.value.activeItems.value.map(row => [row.SKU, row.Quantity])))
  const setSkuQuantities = values => {
    if (working.value && direct.value) form.value.setSkuQuantities(values)
  }
  const itemPositions = computed(() => new Map(pageState.getChildRows(ITEMS_RESOURCE, RESOURCE_NAME)
    .map((row, index) => [row.Code || sourceCodesOf(row).join(',') || row.SKU, index])))
  const setLine = (line, key, value) => {
    if ((key === 'SupplierItemCode' || key === 'TaxCode') && !itemHeaders.value.includes(key)) return
    const index = itemPositions.value.get(line.key)
    if (working.value && index !== undefined) pageState.updateChild(ITEMS_RESOURCE, index, { [key]: value ?? '' }, RESOURCE_NAME)
  }
  const removeLine = line => {
    const index = itemPositions.value.get(line.key)
    if (working.value && index !== undefined) pageState.removeChild(ITEMS_RESOURCE, index, RESOURCE_NAME)
  }

  const charges = computed(() => parseExtraChargesBreakup(record.value.ExtraChargesBreakup))
  const chargeFields = computed(() => Object.entries(charges.value).map(([key, value]) => ({ key, value, label: chargeLabel(key) })))
  const chargeLines = computed(() => chargeFields.value.filter(entry => entry.value !== 0)
    .map(entry => ({ ...entry, value: money(entry.value) })))
  const totals = computed(() => TOTALS.map(entry => ({ ...entry, value: money(record.value[entry.key]) })))
  const total = computed(() => money(record.value.TotalAmount))
  const setCharge = (key, value) => set('ExtraChargesBreakup', serializeExtraChargesBreakup({ ...charges.value, [key]: value }))

  const terms = computed(() => {
    const saved = parsePurchaseOrderRequirements(record.value.Requirements)
    const definitions = new Map(catalogue.value.map(term => [term.column, term]))
    for (const [column, term] of Object.entries(saved)) {
      if (!definitions.has(column)) definitions.set(column, {
        column, name: humanizeString(column.slice('Requirement'.length)), type: term.type
      })
    }
    return [...definitions.values()].map(definition => {
      const answer = saved[definition.column]
      const selected = answer?.options || []
      return {
        ...definition, answer, enabled: Boolean(answer), selected,
        options: [...new Set([...(definition.options || []), ...selected])],
        error: shownTermErrors.has(definition.column) ? (errors.value['Requirements.' + definition.column] ?? '') : ''
      }
    })
  })
  const setTerm = (term, change) => {
    if (change === false || Object.keys(change).length === 0) shownTermErrors.delete(term.column)
    set('Requirements', setPurchaseOrderRequirement(record.value.Requirements, term, change))
  }
  const toggleTermOption = (term, option, checked) => {
    const options = term.selected.filter(value => value !== option)
    if (checked) options.push(option)
    setTerm(term, { options })
  }
  const agreedTerms = computed(() => terms.value.filter(term => term.enabled))
  const supplierName = computed(() => getSupplier(record.value.SupplierCode)?.Name || record.value.SupplierCode)
  const summary = computed(() => [
    { label: 'Supplier', value: supplierName.value },
    { label: 'PO Date', value: toDateOnly(record.value.PODate) },
    { label: 'Expected Delivery Date', value: record.value.ExpectedDeliveryDate },
    { label: 'Ship-to Warehouse', value: getWarehouse(record.value.ShipToWarehouseCode)?.name || record.value.ShipToWarehouseCode },
    { label: 'Currency', value: record.value.Currency },
    { label: 'Remarks', value: record.value.Remarks }
  ])
  const canApprove = computed(() => !editing && form.value.canApproveOnCreate.value)
  const approveOnCreate = control('approveOnCreate', false)
  const internalNote = control('internalNote', '')
  const closeRFQCodes = control('closeRFQCodes', [])
  const closableRFQs = computed(() => editing || !canRead('RFQs') ? []
    : form.value.rfqCloseOffer.value.filter(rfq => allowed('close', 'RFQs', rfq)))
  watch(() => quotationCodes.value.join(','), () => declinedRFQs.clear())
  watchEffect(() => {
    if (editing || !working.value) return
    const codes = closableRFQs.value.map(rfq => rfq.Code).filter(code => !declinedRFQs.has(code))
    if (codes.join(',') !== parseCodes(closeRFQCodes.value).join(',')) setControl('closeRFQCodes', codes)
  })
  const closeOffers = computed(() => {
    const selected = new Set(parseCodes(closeRFQCodes.value))
    return closableRFQs.value.map(rfq => {
      const lines = source.itemsOfRFQ(rfq.Code)
      const captions = lines.slice(0, 4).map(line => {
        const name = line.primary || line.sku
        const shortName = name.length > 12 ? name.slice(0, 12).trim() + '...' : name
        return [shortName, line.quantity, line.uom].join(' ').trim()
      })
      return {
        code: rfq.Code, checked: selected.has(rfq.Code),
        label: [rfq.Code, toDateOnly(rfq.RFQDate || rfq.CreatedAt), rfq.Username || rfq.CreatedBy].filter(Boolean).join(' · '),
        caption: captions.slice(0, 2).join(' · '),
        secondCaption: captions.slice(2).join(' · ') + (lines.length > 4 ? ' ...' : '')
      }
    })
  })
  const toggleRFQ = (offer, checked) => {
    if (!working.value) return
    if (checked) declinedRFQs.delete(offer.code)
    else declinedRFQs.add(offer.code)
  }

  const validate = async (submit = false) => {
    if (step.value === 1) stepOneAttempted.value = true
    await nextTick()
    if (!canWrite.value || !seeded.value) return 'The purchase order form is unavailable.'
    if (submit && step.value !== 4) return 'Open the final review before you submit.'
    if (step.value === 3) {
      const prefix = 'Requirements.'
      for (const key of Object.keys(errors.value)) {
        if (key.startsWith(prefix)) shownTermErrors.add(key.slice(prefix.length))
      }
    }
    return form.value.validate(step.value)
  }
  sessions.set(pageState, {
    editing, original, canWrite, canReadItems, seeded, loading, step, validate,
    record, errors, stepOneErrors, touched, suppliers: source.suppliers, warehouseOptions, itemHeaders, taxOptions, currencies,
    quoteRows, quotationCodes, toggleQuote, supplierName, direct, skuQuantities, setSkuQuantities,
    canReadQuotes: computed(() => form.value.canReadQuotes.value),
    deliveryDays, setDeliveryDays, set, setControl, selectedItems, itemRows, setLine, removeLine,
    financials: FINANCIALS, chargeFields, setCharge, totals, chargeLines, total,
    canAdjustFinancials: computed(() => form.value.canAdjustFinancials.value),
    adjustFinancials: computed(() => form.value.adjustFinancials.value),
    hasFinancialErrors: computed(() => form.value.hasFinancialErrors.value),
    terms, agreedTerms, setTerm, toggleTermOption, summary, canApprove, approveOnCreate, internalNote, closeOffers, toggleRFQ
  })
  onScopeDispose(() => sessions.delete(pageState))
}

export function purchaseOrderFormActions (pageState, editing = false) {
  const check = async submit => {
    const session = sessions.get(pageState)
    const message = session ? await session.validate(submit) : 'The purchase order form is still loading.'
    return message ? { valid: false, message } : undefined
  }
  return {
    showFormActions: true,
    get actions () {
      const session = sessions.get(pageState)
      if (!session?.canWrite.value || !session.seeded.value) return ['cancel']
      if (session.step.value === 4) return ['back', 'submit']
      return session.step.value === 1 ? ['cancel', 'next'] : ['back', 'next']
    },
    next: () => check(false),
    submit: () => check(true),
    submitLabel: editing ? 'Save' : 'Submit',
    onSubmitSuccess: ({ response, code }, { nav }) => {
      const saved = Array.isArray(response?.data)
        ? response.data.find(entry => entry?.data?.result?.parentCode || entry?.data?.parentCode) : null
      const orderCode = saved?.data?.result?.parentCode || saved?.data?.parentCode || code
      nav.goTo(orderCode ? 'view' : 'index', orderCode ? { code: orderCode } : {})
    },
    cancel: (_, { nav }) => {
      nav.goTo(editing ? 'view' : 'index')
      return false
    }
  }
}

export function usePurchaseOrderFormContext (props) {
  const pageState = inject('pageState')
  const ui = useAQLConfig()
  const session = computed(() => sessions.get(pageState))
  const form = computed(() => session.value ? reactive(session.value) : {})
  const gutter = computed(() => props.gutter || ui.gutterFallback)
  const gutterClass = computed(() => 'q-gutter-y-' + gutter.value)
  const columnGutterClass = computed(() => 'q-col-gutter-x-' + gutter.value)
  const gridClass = computed(() => 'q-col-gutter-' + gutter.value)
  const visible = computed(() => form.value.canWrite && form.value.seeded && !form.value.loading && form.value.step === props.step)
  return { ui, form, visible, gutterClass, columnGutterClass, gridClass }
}
