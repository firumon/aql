import { computed, inject, onScopeDispose, ref, shallowReactive, watch } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import {
  ITEMS_RESOURCE, PAYMENTS_RESOURCE, RESOURCE_NAME, isPurchaseEditable
} from 'src/_resource/Operation/Purchases/composables/usePurchaseProgress'
import {
  PURCHASE_CONTROLS, WALK_IN_PAYMENT_PERMISSION_MESSAGE, buildPurchaseInitNodes, validatePurchaseStep, validatePurchaseSubmit
} from 'src/_resource/Operation/Purchases/composables/usePurchasePayload'
import { usePurchaseResource } from 'src/_resource/Operation/Purchases/composables/usePurchaseResource'
import {
  calculatePurchaseTotals, normalizeTaxInclusive, parseExtraChargesBreakup, parseTaxDetails, serializeExtraChargesBreakup
} from 'src/_resource/Operation/Purchases/composables/usePurchaseTotals'
import { evaluatePurchasePayment, getPaymentRoundOffTolerance } from 'src/_resource/Operation/Purchases/composables/usePurchasePayment'
import { DEFAULT_STORAGE } from 'src/_resource/Operation/StockMovements/composables/useStockMovementPayload'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

const sessions = shallowReactive(new WeakMap())

export const purchaseAddWizard = {
  persist: false,
  contents: [
    'PurchaseDetails',
    'PurchaseItemEntries',
    'PurchaseFinancials',
    'PurchaseConfirmation',
    'PurchaseQuickStock',
    'PurchaseQuickPayment',
    'PurchaseReviewDetails',
    'PurchaseReviewItems',
    'PurchaseReviewTotals',
    'PurchaseReviewStock',
    'PurchaseReviewPayment'
  ],
  PropsContent: ({ gutter }) => ({ gutter }),
  PropsPurchaseDetails: { step: 1 },
  PropsPurchaseItemEntries: { step: 2 },
  PropsPurchaseFinancials: { step: 2 },
  PropsPurchaseConfirmation: { step: 3 },
  PropsPurchaseQuickStock: { step: 3 },
  PropsPurchaseQuickPayment: { step: 3 },
  PropsPurchaseReviewDetails: { step: 4 },
  PropsPurchaseReviewItems: { step: 4 },
  PropsPurchaseReviewTotals: { step: 4 },
  PropsPurchaseReviewStock: { step: 4 },
  PropsPurchaseReviewPayment: { step: 4 }
}

export const purchaseEditWizard = {
  persist: false,
  contents: [
    'PurchaseDetails',
    'PurchaseItemEntries',
    'PurchaseFinancials',
    'PurchaseReviewDetails',
    'PurchaseReviewItems',
    'PurchaseReviewTotals'
  ],
  PropsContent: ({ gutter }) => ({ gutter }),
  PropsPurchaseDetails: { step: 1 },
  PropsPurchaseItemEntries: { step: 2 },
  PropsPurchaseFinancials: { step: 2 },
  PropsPurchaseReviewDetails: { step: 3 },
  PropsPurchaseReviewItems: { step: 3 },
  PropsPurchaseReviewTotals: { step: 3 }
}

export function mountPurchaseForm ({ pageState, resourceRecord, resourceConfig, routeInfo }, editing = false) {
  const { user } = useAuth()
  const { allowed } = resourceConfig
  const { resourceHeaders: itemHeaders } = useResourceConfig(ITEMS_RESOURCE)
  const source = usePurchaseResource()
  const { _C } = useCurrencyResource()

  const record = computed(() => pageState.getRecord(null, RESOURCE_NAME) || {})
  const storageOptions = computed(() => source.storageOptionsOf(record.value.WarehouseCode))
  const rawItems = computed(() => pageState.getChildRows(ITEMS_RESOURCE, RESOURCE_NAME) || [])
  const items = computed(() => rawItems.value.filter((r) => r._action !== 'deactivate'))
  const code = computed(() => routeInfo.value?.code)
  const original = computed(() => {
    const row = editing ? resourceRecord.record.value : null
    return row?.Code === code.value ? row : null
  })
  const canWrite = computed(() => editing
    ? Boolean(isPurchaseEditable(original.value) && allowed('update', RESOURCE_NAME, original.value))
    : allowed('create', RESOURCE_NAME))
  const canReadItems = computed(() => !editing || allowed('read', ITEMS_RESOURCE))
  const canConfirm = computed(() => allowed('Confirm', RESOURCE_NAME))
  const canPostStock = computed(() => allowed('PostStock', RESOURCE_NAME) && allowed('create', 'StockMovements'))
  const canRecordPayment = computed(() => allowed('RecordPayment', RESOURCE_NAME) && allowed('create', PAYMENTS_RESOURCE))
  const loading = computed(() => editing && resourceRecord.loading.value)
  const seeded = ref(false)
  const paymentAmountManual = ref(false)

  const seed = () => {
    if (seeded.value || !canWrite.value || loading.value) return
    if (editing && (!original.value || !canReadItems.value)) return
    const actorName = user.value?.name || user.value?.email || ''
    const nodes = buildPurchaseInitNodes({
      purchase: editing ? original.value : null,
      actorName,
      source,
      confirmOnCreate: !editing && canConfirm.value,
      postStockOnCreate: !editing && canPostStock.value
    })
    seeded.value = pageState.applyNodes(nodes).valid === true
  }

  watch(code, () => {
    seeded.value = false
    paymentAmountManual.value = false
    pageState.resetForResource(RESOURCE_NAME)
    seed()
  }, { immediate: true })

  if (editing) watch([resourceRecord.record, canWrite, loading, canReadItems], seed)
  else watch(canWrite, seed)

  const step = computed(() => pageState.meta.currentStep || 1)
  const working = computed(() => canWrite.value && seeded.value && !pageState.meta.submitting)

  const set = (key, value) => {
    if (!working.value) return
    pageState.setRecord(key, value ?? '', RESOURCE_NAME)
  }

  const control = (key, fallback) => computed({
    get: () => pageState.getControls(key, fallback, RESOURCE_NAME),
    set: (value) => {
      if (!working.value) return
      pageState.setControls(key, value, RESOURCE_NAME)
    }
  })

  const confirmOnCreate = control(PURCHASE_CONTROLS.CONFIRM_ON_CREATE, false)
  const confirmationComment = control(PURCHASE_CONTROLS.CONFIRMATION_COMMENT, '')
  const postStockOnCreate = control(PURCHASE_CONTROLS.POST_STOCK_ON_CREATE, false)
  const stockStorageName = control(PURCHASE_CONTROLS.STOCK_STORAGE_NAME, DEFAULT_STORAGE)
  const recordPaymentOnCreate = control(PURCHASE_CONTROLS.RECORD_PAYMENT_ON_CREATE, false)
  const paymentDate = control(PURCHASE_CONTROLS.PAYMENT_DATE, '')
  const paymentAmount = control(PURCHASE_CONTROLS.PAYMENT_AMOUNT, 0)
  const paymentMode = control(PURCHASE_CONTROLS.PAYMENT_MODE, 'Cash')
  const paymentReference = control(PURCHASE_CONTROLS.PAYMENT_REFERENCE, '')
  const paymentRemarks = control(PURCHASE_CONTROLS.PAYMENT_REMARKS, '')
  const closeWithRoundOff = control(PURCHASE_CONTROLS.CLOSE_WITH_ROUND_OFF, false)

  const isWalkIn = computed(() => !String(record.value.SupplierCode || '').trim())
  const hasWarehouse = computed(() => Boolean(String(record.value.WarehouseCode || '').trim()))
  const taxInclusive = computed(() => normalizeTaxInclusive(record.value.TaxInclusive))

  const totals = computed(() => calculatePurchaseTotals({
    items: items.value,
    discountAmount: record.value.DiscountAmount,
    extraChargesBreakup: record.value.ExtraChargesBreakup,
    extraCharges: record.value.ExtraCharges,
    taxInclusive: taxInclusive.value
  }))

  const extraChargesBreakup = computed(() => parseExtraChargesBreakup(record.value.ExtraChargesBreakup))
  const taxDetails = computed(() => parseTaxDetails(totals.value.TaxDetails))

  const setExtraCharge = (key, value) => {
    if (!working.value) return
    const next = { ...extraChargesBreakup.value, [key]: Math.max(0, Number(value) || 0) }
    set('ExtraChargesBreakup', serializeExtraChargesBreakup(next))
  }

  const setSupplierCode = (val) => {
    set('SupplierCode', val || '')
    if (val) {
      const sup = source.getSupplier(val)
      if (sup?.Currency && !String(record.value.Currency || '').trim()) {
        set('Currency', sup.Currency)
      }
    }
  }

  const walkInPaymentWarning = computed(() =>
    confirmOnCreate.value && isWalkIn.value && !canRecordPayment.value ? WALK_IN_PAYMENT_PERMISSION_MESSAGE : ''
  )

  const setPaymentAmount = (value) => {
    if (!working.value || !canRecordPayment.value) return
    paymentAmountManual.value = true
    paymentAmount.value = Number(value)
  }

  watch(
    [step, working, confirmOnCreate, isWalkIn, canRecordPayment, recordPaymentOnCreate, () => totals.value.totalAmount],
    ([currentStep, canEdit, confirmed, walkIn, canPay, recordPay, total]) => {
      if (editing || !canEdit) return
      if (!recordPay) paymentAmountManual.value = false
      if (!paymentAmountManual.value && paymentAmount.value !== total) paymentAmount.value = total
      if (currentStep === 3 && confirmed && walkIn && canPay && !recordPay) recordPaymentOnCreate.value = true
    },
    { immediate: true }
  )

  const paymentEval = computed(() => evaluatePurchasePayment({
    totalAmount: totals.value.totalAmount,
    priorPaid: 0,
    amount: paymentAmount.value,
    closeWithRoundOff: closeWithRoundOff.value,
    currencyCode: record.value.Currency
  }))

  const roundOffTolerance = computed(() => getPaymentRoundOffTolerance(record.value.Currency))

  const itemKey = (row) => String(row?.Code || row?.SKU || '')

  const setItemField = (rowOrIndex, field, value) => {
    if (!working.value) return
    const targetRow = typeof rowOrIndex === 'number' ? items.value[rowOrIndex] : rowOrIndex
    const targetKey = itemKey(targetRow)
    const idx = rawItems.value.findIndex((r) => itemKey(r) === targetKey)
    if (idx < 0) return
    pageState.setChildren(ITEMS_RESOURCE, idx, field, value, RESOURCE_NAME)
  }

  const addOrSyncSkus = (selectedMap) => {
    if (!working.value) return
    const entries = Array.isArray(selectedMap)
      ? selectedMap.map((skuCode) => [skuCode, 1])
      : Object.entries(selectedMap || {}).filter(([, qty]) => Number(qty) > 0)
    const selectedSet = new Set(entries.map(([skuCode]) => String(skuCode || '')))
    const existingBySku = new Map(rawItems.value.map((r) => [String(r.SKU || ''), r]))
    const nextActive = entries.map(([skuCode, qty]) => {
      const existing = existingBySku.get(String(skuCode || ''))
      if (existing) {
        const next = { ...existing, Quantity: Number(qty) || existing.Quantity || 1 }
        if (existing.Code) next._action = 'update'
        else delete next._action
        return next
      }
      const sku = source.getSku(skuCode) || {}
      return {
        SKU: skuCode,
        Quantity: Number(qty) || 1,
        StockedQuantity: 0,
        Rate: Number(sku._raw?.PurchasePrice || sku._raw?.CostPrice || 0),
        DiscountAmount: 0,
        TaxCode: sku.taxCode || sku.TaxCode || '',
        TaxableAmount: 0,
        TaxAmount: 0,
        LineTotal: 0,
        Remarks: '',
        Progress: 'PENDING',
        Status: 'Active'
      }
    })
    const deactivated = editing
      ? rawItems.value
          .filter((r) => r.Code && !selectedSet.has(String(r.SKU || '')))
          .map((r) => ({ ...r, _action: 'deactivate' }))
      : []
    pageState.updateResource(RESOURCE_NAME, {
      children: [{ resource: ITEMS_RESOURCE, records: [...nextActive, ...deactivated] }]
    })
  }

  const formatMoney = (amount) => {
    const currency = record.value.Currency
    return _C(amount, true, currency, currency)
  }

  const session = {
    editing,
    step,
    record,
    items,
    original,
    loading,
    seeded,
    canWrite,
    canReadItems,
    canConfirm,
    canPostStock,
    canRecordPayment,
    working,
    itemHeaders,
    source,
    skuUom: source.skuUom,
    isWalkIn,
    hasWarehouse,
    taxInclusive,
    totals,
    extraChargesBreakup,
    taxDetails,
    confirmOnCreate,
    confirmationComment,
    postStockOnCreate,
    stockStorageName,
    storageOptions,
    recordPaymentOnCreate,
    paymentDate,
    paymentAmount,
    setPaymentAmount,
    walkInPaymentWarning,
    paymentMode,
    paymentReference,
    paymentRemarks,
    closeWithRoundOff,
    paymentEval,
    roundOffTolerance,
    set,
    setSupplierCode,
    setExtraCharge,
    itemKey,
    setItemField,
    addOrSyncSkus,
    formatMoney,
    validate: (submit) => {
      const res = submit ? validatePurchaseSubmit(pageState) : validatePurchaseStep(step.value, pageState)
      return res.valid ? '' : res.message
    }
  }

  sessions.set(pageState, session)
  onScopeDispose(() => sessions.delete(pageState))
  return session
}

export function purchaseFormActions (pageState, editing = false) {
  const finalStep = editing ? 3 : 4
  const check = (submit) => {
    const session = sessions.get(pageState)
    const message = session ? session.validate(submit) : 'The purchase form is still loading.'
    return message ? { valid: false, message } : undefined
  }
  return {
    showFormActions: true,
    get actions () {
      const session = sessions.get(pageState)
      if (!session?.canWrite.value || !session.seeded.value) return ['cancel']
      if (session.step.value === finalStep) return ['back', 'submit']
      return session.step.value === 1 ? ['cancel', 'next'] : ['back', 'next']
    },
    next: () => check(false),
    submit: () => check(true)
  }
}

export function usePurchaseFormContext (props = {}) {
  const pageState = inject('pageState', null)
  const session = pageState ? sessions.get(pageState) : null
  const ui = useAQLConfig()
  const gutterSize = computed(() => props.gutter || ui.gutterFallback)
  const gutterClass = computed(() => `q-gutter-y-${gutterSize.value}`)
  const columnGutterClass = computed(() => `q-col-gutter-x-${gutterSize.value}`)
  const gridClass = computed(() => `q-col-gutter-${gutterSize.value}`)
  const rowDelay = (index) => ({ animationDelay: `${index * ui.rowStaggerMs}ms` })
  const isActive = computed(() => Boolean(session?.seeded?.value) && (!props.step || session.step.value === props.step))
  return { session, ui, gutterClass, columnGutterClass, gridClass, rowDelay, isActive }
}
