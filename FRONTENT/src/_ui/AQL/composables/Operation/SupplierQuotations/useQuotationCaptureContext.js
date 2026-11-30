import { computed, inject, nextTick, onScopeDispose, ref, shallowReactive, watch } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { RESOURCE_NAME as PROCUREMENTS } from 'src/_resource/Operation/Procurements/composables/useProcurementPayload'
import { useSupplierQuotationResource } from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationResource'
import {
  buildQuotationInitNodes, buildQuotationEditInitNodes, useSupplierQuotationForm,
  validUntilDateFromDays, validityDaysFromDate
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationForm'
import {
  RESOURCE_NAME, ITEMS_RESOURCE, buildQuotationItemRecord, readRequirementFulfillment, writeRequirementFulfillment, toDateInputValue
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationPayload'
import {
  EXTRA_CHARGE_KEYS, ITEM_FULFILLMENT_OPTIONS, isEditable, chargeLabel
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationProgress'
import { isQuotedItem, parseCharges, stringifyCharges } from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationTotals'
import { fulfillmentMarks } from './useQuotationEvaluationContext'

const sessions = shallowReactive(new WeakMap())
const EMPTY = Object.freeze([])
const MOQ_OVERRIDES = 'QuotationMOQOverrides'
const TOTALS = [
  ['Subtotal', 'SubtotalAmount'], ['Discount', 'DiscountAmount'], ['Tax', 'TaxAmount'],
  ['Recoverable Tax', 'RecoverableTaxAmount'], ['Extra charges', 'ExtraCharges'], ['Total', 'TotalAmount']
]
const FULFILLMENTS = [
  ['Item', 'ItemFulfillment'], ['Quantity', 'QuantityFulfillment'],
  ['Delivery', 'DeliveryFulfillment'], ['Quality', 'QualityFulfillment']
]

export function mountQuotationCapture ({ pageState, resourceRecord, resourceConfig, routeInfo }, editing = false) {
  const { user } = useAuth()
  const original = computed(() => editing ? resourceRecord.record.value : null)
  const record = computed(() => pageState.getRecord(null, RESOURCE_NAME) || {})
  const items = computed(() => pageState.getChildRows(ITEMS_RESOURCE, RESOURCE_NAME))
  const form = useSupplierQuotationForm(record, items, original)
  const canWrite = computed(() => editing
    ? Boolean(original.value?.Code && isEditable(original.value) && resourceConfig.allowed('update', RESOURCE_NAME, original.value))
    : resourceConfig.allowed('create', RESOURCE_NAME))
  const seeded = ref(false)
  const { quotationItemsOf } = useSupplierQuotationResource()
  const savedItems = computed(() => editing && resourceConfig.allowed('read', ITEMS_RESOURCE) && original.value?.Code
    ? quotationItemsOf(original.value.Code) : EMPTY)

  const seed = () => {
    if (seeded.value || !canWrite.value) return
    if (editing && (original.value.Code !== routeInfo.value?.code || !savedItems.value.length)) return
    const actorName = user.value?.name || user.value?.email || ''
    const nodes = editing ? buildQuotationEditInitNodes({ quotation: original.value, items: savedItems.value, actorName })
      : buildQuotationInitNodes({ actorName, actorRole: user.value?.role })
    // A linked draft can become direct. Keep the procurement slot before the quote.
    if (!editing) pageState.initResource(PROCUREMENTS)
    seeded.value = pageState.applyNodes(nodes).valid === true
  }

  watch(() => routeInfo.value?.code, () => {
    seeded.value = false
    pageState.resetForResource(RESOURCE_NAME)
    seed()
  }, { immediate: true })
  watch([canWrite, original, savedItems], seed, { flush: 'post' })

  const step = computed(() => pageState.meta.currentStep || 1)
  const reviewStep = computed(() => form.activeRequirements.value.length + 3)
  const validate = async () => {
    await nextTick()
    if (!canWrite.value) return 'This quotation cannot be changed.'
    if (step.value !== reviewStep.value) return 'Open the review step before you submit.'
    return form.validate(pageState)
  }
  const next = async () => {
    await nextTick()
    if (!canWrite.value) return 'This quotation cannot be changed.'
    if (step.value === 1) {
      if (record.value.RFQCode ? !record.value.RFQSupplierCode : !record.value.SupplierCode) return 'Choose a supplier.'
    }
    return step.value === 2 ? form.validate(pageState) : ''
  }

  const canVerify = computed(() => !editing && resourceConfig.allowed('Verify'))
  watch(canVerify, allowed => {
    if (!allowed && seeded.value) pageState.setControls('verifyOnCreate', false, RESOURCE_NAME)
  })
  sessions.set(pageState, { editing, original, record, items, form, canWrite, canVerify, seeded, step, reviewStep, validate, next })
  onScopeDispose(() => sessions.delete(pageState))
}

export function quotationCaptureActions (pageState, editing = false) {
  const check = message => message ? { valid: false, message } : undefined
  return {
    showFormActions: true,
    get actions () {
      const session = sessions.get(pageState)
      if (!session?.canWrite.value || !session.seeded.value) return ['cancel']
      if (session.step.value === session.reviewStep.value) return ['back', 'submit']
      return session.step.value === 1 ? ['cancel', 'next'] : ['back', 'next']
    },
    next: async () => check(await sessions.get(pageState)?.next() || ''),
    submit: async () => check(await sessions.get(pageState)?.validate() ?? 'The quotation is still loading.'),
    submitLabel: 'Submit Quotation',
    successRoute: editing ? 'view' : 'index',
    cancel: (_, { nav }) => {
      nav.goTo(editing ? 'view' : 'index')
      return false
    }
  }
}

export function useQuotationCaptureContext (props) {
  const pageState = inject('pageState')
  const { resourceHeaders: itemHeaders } = useResourceConfig(ITEMS_RESOURCE)
  const ui = useAQLConfig()
  const currency = useCurrencyResource()
  const { _C } = currency
  const session = computed(() => sessions.get(pageState))
  const record = computed(() => session.value?.record.value || {})
  const items = computed(() => session.value?.items.value || EMPTY)
  const editing = computed(() => session.value?.editing ?? false)
  const original = computed(() => session.value?.original.value)
  const step = computed(() => session.value?.step.value || 1)
  const canWrite = computed(() => session.value?.canWrite.value === true)
  const form = computed(() => session.value?.form)
  const linked = computed(() => Boolean(record.value.RFQCode))
  const supplierName = computed(() => form.value?.supplierName.value || '—')
  const requirements = computed(() => form.value?.activeRequirements.value || EMPTY)
  const answers = computed(() => readRequirementFulfillment(record.value.RequirementFulfillment))
  const requirement = computed(() => requirements.value[step.value - 3])
  const itemIndexes = computed(() => new Map(items.value.flatMap((row, index) =>
    isQuotedItem(row) ? [[row.RFQItemCode || row.SKU, index]] : [])))
  const skuQuantities = computed(() => Object.fromEntries(items.value.filter(isQuotedItem).map(row => [row.SKU, row.Quantity])))
  const charges = computed(() => parseCharges(record.value.ExtraChargesBreakup))
  const set = (column, value) => {
    if (canWrite.value) pageState.setRecord(column, value ?? '', RESOURCE_NAME)
  }
  const setLine = (line, column, value) => {
    if (!canWrite.value) return
    if ((column === 'SupplierItemCode' || column === 'TaxCode') && !itemHeaders.value.includes(column)) return
    const index = itemIndexes.value.get(line.Code)
    const draft = items.value[index] || line.draft
    const overrides = pageState.getControls(MOQ_OVERRIDES, {}, RESOURCE_NAME)
    const wasOverridden = overrides[line.Code] === true
    const hasDifferentMOQ = draft.MOQ != null && draft.MOQ !== '' && draft.MOQ !== draft.Quantity
    const keepMOQ = index !== undefined && (wasOverridden || hasDifferentMOQ)
    const patch = { [column]: value }
    if (column === 'Quantity' && keepMOQ) patch.MOQ = draft.MOQ
    const row = buildQuotationItemRecord(patch, {
      sourceItem: linked.value ? line : {}, saved: draft, parentCode: original.value?.Code
    })
    const overridden = column === 'MOQ' ? row.MOQ !== row.Quantity : keepMOQ
    if (wasOverridden !== overridden) {
      pageState.setControls(MOQ_OVERRIDES, { ...overrides, [line.Code]: overridden }, RESOURCE_NAME)
    }
    if (index === undefined) pageState.addChild(ITEMS_RESOURCE, row, RESOURCE_NAME)
    else pageState.updateChild(ITEMS_RESOURCE, index, row, RESOURCE_NAME)
  }
  const setAnswer = (column, value) => {
    const { column: key, type } = requirement.value
    const answer = { ...answers.value[key], type, [column]: value }
    set('RequirementFulfillment', writeRequirementFulfillment({ ...answers.value, [key]: answer }, requirements.value))
  }
  const money = (value) => _C(value, true, record.value.Currency, record.value.Currency)
  const summary = computed(() => [
    ...(linked.value ? [{ label: 'RFQ', value: record.value.RFQCode }] : []),
    { label: 'Supplier', value: supplierName.value },
    { label: 'Date', value: record.value.Date },
    { label: 'Valid Until Date', value: record.value.ValidUntilDate },
    { label: 'Supplier Quotation Reference', value: record.value.SupplierQuotationReference },
    { label: 'Partial Quoting', value: record.value.PartialQuoting || 'No' },
    { label: 'Remarks', value: record.value.Remarks }
  ])
  return {
    ui, record, editing, original, canWrite, linked, requirement, requirements, answers, charges, money,
    set, setLine, setAnswer, supplierName, summary, skuQuantities, itemHeaders,
    canReadRFQs: computed(() => form.value?.canReadRFQs.value === true),
    canVerify: computed(() => session.value?.canVerify.value === true),
    verifyOnCreate: computed(() => pageState.getControls('verifyOnCreate', false, RESOURCE_NAME)),
    verificationComment: computed(() => pageState.getControls('verificationComment', '', RESOURCE_NAME)),
    setVerification: (column, value) => {
      if (session.value?.canVerify.value) pageState.setControls(column, value ?? '', RESOURCE_NAME)
    },
    setSkuQuantities: values => {
      if (canWrite.value && !linked.value) form.value?.setSkuQuantities(pageState, values)
    },
    gutterClass: computed(() => 'q-gutter-y-' + (props.gutter || ui.gutterFallback)),
    gridClass: computed(() => 'q-col-gutter-' + (props.gutter || ui.gutterFallback)),
    visible: computed(() => canWrite.value && session.value?.seeded.value &&
      (props.step === 'review' ? step.value === session.value?.reviewStep.value :
        props.step === 'requirement' ? Boolean(requirement.value) : step.value === props.step)),
    dayValue: column => record.value[column] ? toDateInputValue(record.value[column]) : '',
    days: computed(() => validityDaysFromDate(record.value.Date, record.value.ValidUntilDate)),
    setDays: value => {
      if (value === '' || value == null) set('ValidUntilDate', '')
      else if (Number.isSafeInteger(Number(value))) set('ValidUntilDate', validUntilDateFromDays(record.value.Date, value))
    },
    rfqs: computed(() => form.value?.activeRfqs.value || EMPTY),
    suppliers: computed(() => form.value?.rfqSuppliers.value || EMPTY),
    masterSuppliers: computed(() => form.value?.masterSuppliers.value || EMPTY),
    lines: computed(() => (linked.value ? form.value?.rfqItems.value : form.value?.directItems.value) || EMPTY),
    taxOptions: computed(() => form.value?.activeTaxGroups.value || EMPTY),
    quoted: computed(() => items.value.filter(isQuotedItem)),
    currencies: currency.activeCurrencies,
    itemOptions: ITEM_FULFILLMENT_OPTIONS,
    chargeKeys: EXTRA_CHARGE_KEYS,
    chargeLabel,
    setCharge: (key, value) => set('ExtraChargesBreakup', stringifyCharges({ ...charges.value, [key]: value })),
    totals: computed(() => TOTALS.map(([label, key]) => ({ label, value: money(record.value[key]) }))),
    fulfillments: computed(() => linked.value ? FULFILLMENTS.map(([label, key]) => ({ label, value: record.value[key] })) : EMPTY),
    fulfillmentMarks,
    answerLabel: key => answers.value[key]?.option ?? answers.value[key]?.value ?? '—'
  }
}
