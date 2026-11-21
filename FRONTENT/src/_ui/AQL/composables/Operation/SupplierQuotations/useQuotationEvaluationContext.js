import { computed, inject, onMounted, onScopeDispose, ref, shallowReactive, watch } from 'vue'
import { usePageRecord } from 'src/composables/resources/usePageRecord'
import { findResourceConfig } from 'src/composables/resources/useResourceConfig'
import { useCurrency } from 'src/composables/useCurrency'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'
import { useSupplierQuotationEvaluation } from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationEvaluation'
import { progressLabel } from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationProgress'
import { RESOURCE_NAME, ITEMS_RESOURCE } from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationResource'

const sessions = shallowReactive(new WeakMap())
const fulfillmentOptions = [
  { label: 'Items', value: 'ItemFulfillment' }, { label: 'Qty', value: 'QuantityFulfillment' },
  { label: 'Delivery', value: 'DeliveryFulfillment' }, { label: 'Quality', value: 'QualityFulfillment' }
]
export const fulfillmentMarks = { Yes: '✅', No: '❌', Partial: '⚠️' }
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })

export function mountQuotationEvaluation ({ pageState, routeInfo }) {
  pageState.resetForResource(RESOURCE_NAME)
  const ui = useAQLConfig()
  const { _C } = useCurrency()
  const rfqCode = ref(String(routeInfo.value?.query?.rfq || ''))
  let storageScope = ''
  try { storageScope = globalThis.localStorage?.getItem('aql_tenant_code') || '' } catch {}
  const evaluation = useSupplierQuotationEvaluation(rfqCode, { storageScope })
  const criterionChoice = ref('')
  const itemChoice = ref('')
  const optionFilters = shallowReactive(new Map())
  const step = computed(() => pageState.meta.currentStep || 1)
  const loading = ref(true)
  const submissionProblem = ref('')
  let stagedItems = []
  watch(() => step.value === 4 ? evaluation.submitNodes.value : null, nodes => {
    pageState.excludeAdditionalAction()
    for (const role of stagedItems) pageState.removeNode(ITEMS_RESOURCE, role)
    stagedItems = []
    submissionProblem.value = ''
    if (!nodes) return
    const invalid = nodes.find(node => node.valid === false)
    if (invalid || !nodes.length) {
      submissionProblem.value = invalid?.message || 'There are no quotation or item changes to save.'
      return
    }
    const result = pageState.applyNodes(nodes)
    if (!result.valid) {
      submissionProblem.value = result.message || 'These choices could not be saved.'
      return
    }
    stagedItems = nodes.filter(node => node.resource === ITEMS_RESOURCE).map(node => node.role)
  }, { immediate: true })
  const criteria = computed(() => new Map(evaluation.criteria.value.map(entry => [entry.column, entry])))
  const activeCriterion = computed(() => criteria.value.get(criterionChoice.value) || evaluation.criteria.value[0])
  const fixedOptions = computed(() => activeCriterion.value?.options?.map(option => option.name) || [])
  const filterKey = computed(() => rfqCode.value + ':' + activeCriterion.value?.column)
  const selectedOptions = computed(() => optionFilters.get(filterKey.value) ?? fixedOptions.value)
  const itemCodes = computed(() => new Set(evaluation.lines.value.map(row => row.Code)))
  const activeItem = computed(() => itemCodes.value.has(itemChoice.value) ? itemChoice.value : evaluation.lines.value[0]?.Code)
  const rates = computed(() => {
    const entries = evaluation.currencyRates.value
    if (!entries.length) return []
    const rowCount = Math.ceil(entries.length / ui.maxControlsPerRow)
    const small = Math.floor(entries.length / rowCount)
    const extra = entries.length % rowCount
    let start = 0
    return Array.from({ length: rowCount }, (_, index) => {
      const size = small + Number(index < extra)
      const row = entries.slice(start, start + size)
      start += size
      return { entries: row, columnClass: 'col-' + 12 / size }
    })
  })

  const money = (value, unit) => value == null ? '—' : _C(value, true, unit, unit)
  const formatNumber = value => value == null ? '—' : numberFormat.format(value)
  const price = (value, row, converted = false) => {
    if (!activeCriterion.value?.monetary) return formatNumber(value)
    return money(value, converted ? row.baseCurrency : row.Currency)
  }

  sessions.set(pageState, {
    ...evaluation, rfqCode, ui, step, loading, submissionProblem, rates, activeCriterion, fixedOptions, selectedOptions, activeItem,
    fulfillmentOptions, fulfillmentMarks, money, formatNumber, price, progressLabel,
    rejectedQuotations: computed(() => evaluation.rejectChoices.value.filter(row => row.reject)),
    stayingVerified: computed(() => evaluation.rejectChoices.value.filter(row => !row.reject)),
    comparison: computed(() => evaluation.compareRequirement(activeCriterion.value?.column, selectedOptions.value)),
    itemComparison: computed(() => activeItem.value ? evaluation.compareItem(activeItem.value) : []),
    chooseRfq: code => {
      rfqCode.value = code
      itemChoice.value = ''
      criterionChoice.value = ''
    },
    chooseCriterion: column => { criterionChoice.value = column },
    chooseItem: code => { itemChoice.value = code },
    filterOptions: options => optionFilters.set(filterKey.value, options)
  })
  onScopeDispose(() => sessions.delete(pageState))
}

export function quotationEvaluationActions (pageState) {
  return {
    get actions () {
      const step = sessions.get(pageState)?.step.value
      if (step === 4) return ['back', 'submit']
      return step > 1 ? ['back', 'next'] : ['cancel', 'next']
    },
    next: () => {
      const session = sessions.get(pageState)
      if (session?.loading.value) return { valid: false, message: 'Wait for the RFQ data to load.' }
      if (!session?.rfq.value) return { valid: false, message: 'Choose an RFQ.' }
      if (session.step.value === 3) {
        const emptyPartial = session.review.value.find(row =>
          row.PartialQuoting === 'Yes' && !row.quotedItems.some(item => item.included))
        if (emptyPartial) return { valid: false, message: `Include at least one item in ${emptyPartial.Code}.` }
        const missingComment = session.rejectedQuotations.value.find(row => !row.rejectionComment.trim())
        if (missingComment) return { valid: false, message: `Enter a rejection comment for ${missingComment.Code}.` }
      }
    },
    submit: () => {
      const session = sessions.get(pageState)
      if (!session?.rfq.value || session.step.value !== 4) return { valid: false, message: 'Review your choices before you submit.' }
      if (session.submissionProblem.value) return { valid: false, message: session.submissionProblem.value }
      return { successMsg: 'Quotation choices saved.' }
    },
    submitLabel: 'Submit',
    successRoute: 'index',
    cancel: (_, { nav }) => {
      nav.goTo('index')
      return false
    }
  }
}

export function useQuotationEvaluationContext (props) {
  const pageState = inject('pageState')
  const session = sessions.get(pageState)
  const rfqs = props.summary ? usePageRecord('RFQs') : null
  if (rfqs) {
    const sheets = [
      RESOURCE_NAME, ITEMS_RESOURCE, 'RFQs', 'RFQItems', 'RFQSuppliers', 'Suppliers', 'Currencies', 'SKUs', 'Products'
    ].filter(name => findResourceConfig(name)?.permissions?.canRead !== false)
      .map(name => name === 'RFQs' ? rfqs : usePageRecord(name))
    onMounted(async () => {
      try { await Promise.all(sheets.map(sheet => sheet.reload())) } finally { session.loading.value = false }
    })
  }
  return {
    ...session, rfqs: rfqs?.records,
    gutterClass: computed(() => 'q-gutter-y-' + (props.gutter || session.ui.gutterFallback)),
    gridClass: computed(() => 'q-col-gutter-' + (props.gutter || session.ui.gutterFallback)),
    visible: computed(() => session.step.value === props.step && (props.summary || Boolean(session.rfq.value)))
  }
}
