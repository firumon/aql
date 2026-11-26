import { computed, inject, onMounted, onScopeDispose, ref, shallowReactive, watch } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { usePageRecord } from 'src/composables/resources/usePageRecord'
import { findResourceConfig } from 'src/composables/resources/useResourceConfig'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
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
const CAPTURE_SHEETS = ['RFQs', 'RFQItems', 'RFQSuppliers', 'Suppliers', 'Currencies', 'Procurements', 'SKUs', 'Products', 'Taxes']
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
  const hydrated = ref(false)

  const seed = () => {
    if (seeded.value || !hydrated.value || !canWrite.value) return
    if (editing && original.value.Code !== routeInfo.value?.code) return
    const actorName = user.value?.name || user.value?.email || ''
    const nodes = editing ? buildQuotationEditInitNodes({ quotation: original.value, actorName }) : buildQuotationInitNodes({ actorName })
    seeded.value = pageState.applyNodes(nodes).valid === true
  }

  watch(() => routeInfo.value?.code, () => {
    seeded.value = false
    pageState.resetForResource(RESOURCE_NAME)
    seed()
  }, { immediate: true })
  watch([canWrite, original, hydrated], seed, { flush: 'post' })

  const step = computed(() => pageState.meta.currentStep || 1)
  const reviewStep = computed(() => form.activeRequirements.value.length + 3)
  const validate = () => {
    if (!canWrite.value) return 'This quotation cannot be changed.'
    if (step.value !== reviewStep.value) return 'Open the review step before you submit.'
    return form.validate(pageState)
  }
  const next = () => {
    if (!canWrite.value) return 'This quotation cannot be changed.'
    if (step.value === 1) {
      if (!record.value.RFQCode) return 'Choose an RFQ.'
      if (!record.value.RFQSupplierCode) return 'Choose a supplier.'
    }
    return step.value === 2 ? form.validate(pageState) : ''
  }

  sessions.set(pageState, { editing, original, record, items, form, canWrite, seeded, hydrated, step, reviewStep, validate, next })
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
    next: () => check(sessions.get(pageState)?.next() || ''),
    submit: () => check(sessions.get(pageState)?.validate() ?? 'The quotation is still loading.'),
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
  const ui = useAQLConfig()
  const currency = useCurrencyResource()
  const { _C } = currency
  const session = computed(() => sessions.get(pageState))
  const record = computed(() => session.value?.record.value || {})
  const items = computed(() => session.value?.items.value || EMPTY)
  const editing = computed(() => session.value?.editing ?? false)
  const original = computed(() => session.value?.original.value)
  if (props.step === 1) {
    const sheets = new Map([...CAPTURE_SHEETS, ITEMS_RESOURCE].map(name => [name, usePageRecord(name)]))
    onMounted(() => {
      watch(session, async current => {
        if (!current) return
        const names = current.editing ? [...CAPTURE_SHEETS, ITEMS_RESOURCE] : CAPTURE_SHEETS
        current.hydration ??= Promise.all(names
          .filter(name => findResourceConfig(name)?.permissions?.canRead !== false)
          .map(name => sheets.get(name).reload()))
        await current.hydration
        if (session.value === current) current.hydrated.value = true
      }, { immediate: true })
    })
  }
  const step = computed(() => session.value?.step.value || 1)
  const canWrite = computed(() => session.value?.canWrite.value === true)
  const form = computed(() => session.value?.form)
  const supplierName = computed(() => form.value?.supplierName.value || '—')
  const requirements = computed(() => form.value?.activeRequirements.value || EMPTY)
  const answers = computed(() => readRequirementFulfillment(record.value.RequirementFulfillment))
  const requirement = computed(() => requirements.value[step.value - 3])
  const itemIndexes = computed(() => new Map(items.value.flatMap((row, index) =>
    isQuotedItem(row) ? [[row.RFQItemCode, index]] : [])))
  const charges = computed(() => parseCharges(record.value.ExtraChargesBreakup))
  const set = (column, value) => {
    if (canWrite.value) pageState.setRecord(column, value, RESOURCE_NAME)
  }
  const setLine = (line, column, value) => {
    if (!canWrite.value) return
    const index = itemIndexes.value.get(line.Code)
    const draft = items.value[index] || line.draft
    const overrides = pageState.getControls(MOQ_OVERRIDES, {}, RESOURCE_NAME)
    const wasOverridden = overrides[line.Code] === true
    const hasDifferentMOQ = draft.MOQ != null && draft.MOQ !== '' && draft.MOQ !== draft.Quantity
    const keepMOQ = index !== undefined && (wasOverridden || hasDifferentMOQ)
    const patch = { [column]: value }
    if (column === 'Quantity' && keepMOQ) patch.MOQ = draft.MOQ
    const row = buildQuotationItemRecord(patch, { sourceItem: line, saved: draft, parentCode: original.value?.Code })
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
    { label: 'RFQ', value: record.value.RFQCode },
    { label: 'Supplier', value: supplierName.value },
    { label: 'Date', value: record.value.Date },
    { label: 'Valid Until Date', value: record.value.ValidUntilDate },
    { label: 'Supplier Quotation Reference', value: record.value.SupplierQuotationReference },
    { label: 'Partial Quoting', value: record.value.PartialQuoting || 'No' },
    { label: 'Remarks', value: record.value.Remarks }
  ])
  return {
    ui, record, editing, original, canWrite, requirement, requirements, answers, charges, money, set, setLine, setAnswer, supplierName, summary,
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
    lines: computed(() => form.value?.rfqItems.value || EMPTY),
    taxOptions: computed(() => form.value?.activeTaxGroups.value || EMPTY),
    quoted: computed(() => items.value.filter(isQuotedItem)),
    currencies: currency.activeCurrencies,
    itemOptions: ITEM_FULFILLMENT_OPTIONS,
    chargeKeys: EXTRA_CHARGE_KEYS,
    chargeLabel,
    setCharge: (key, value) => set('ExtraChargesBreakup', stringifyCharges({ ...charges.value, [key]: value })),
    totals: computed(() => TOTALS.map(([label, key]) => ({ label, value: money(record.value[key]) }))),
    fulfillments: computed(() => FULFILLMENTS.map(([label, key]) => ({ label, value: record.value[key] }))),
    fulfillmentMarks,
    answerLabel: key => answers.value[key]?.option ?? answers.value[key]?.value ?? '—'
  }
}
