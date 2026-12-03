import { computed, inject, nextTick, ref, watch } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { useCurrency } from 'src/composables/useCurrency'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { PAYMENTS_RESOURCE, RESOURCE_NAME, usePurchaseResource } from 'src/_resource/Operation/Purchases/composables/usePurchaseResource'
import {
  PAYMENT_STATUS, canForceCancelPurchase, canRecordPayment, paymentStatusLabel, paymentStatusColor
} from 'src/_resource/Operation/Purchases/composables/usePurchaseProgress'
import { evaluatePurchasePayment } from 'src/_resource/Operation/Purchases/composables/usePurchasePayment'
import { buildRecordPaymentNodes, buildVoidPaymentNodes } from 'src/_resource/Operation/Purchases/composables/usePurchasePayload'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

const contexts = new WeakMap()
const PAYMENT_MODES = ['Cash', 'Cheque', 'Bank Transfer', 'Card', 'Other']

function todayIso () {
  return new Date().toISOString().slice(0, 10)
}

function createContext (api) {
  const source = usePurchaseResource()
  const config = useResourceConfig(RESOURCE_NAME)
  const { user } = useAuth()
  const { _C } = useCurrency()

  const code = api.useControls('recordPaymentPurchase', '')
  const bound = api.useControls('recordPaymentBoundPurchase', '')
  const date = api.useControls('recordPaymentDate', todayIso())
  const amount = api.useControls('recordPaymentAmount', 0)
  const mode = api.useControls('recordPaymentMode', 'Cash')
  const reference = api.useControls('recordPaymentReference', '')
  const remarks = api.useControls('recordPaymentRemarks', '')
  const closeWithRoundOff = api.useControls('recordPaymentCloseRoundOff', false)
  const gate = api.useControls('recordPaymentGate', '')
  const voidCode = ref('')
  const voidDialogOpen = ref(false)
  const voidBusy = ref(false)
  const voidError = ref('')
  const saving = computed(() => api.meta.saving || voidBusy.value)

  const purchase = computed(() => source.getPurchase(code.value))
  const paymentStatus = computed(() => source.paymentStatusOf(purchase.value))
  const stockStatus = computed(() => source.stockStatusOf(purchase.value?.Code))
  const canRecordFor = (row, status) => canRecordPayment(row, status) &&
    config.allowed('RecordPayment', RESOURCE_NAME, row) && config.allowed('create', PAYMENTS_RESOURCE)
  const canVoidFor = (row) => canForceCancelPurchase(row) &&
    config.allowed('RecordPayment', RESOURCE_NAME, row) && config.allowed('Void', PAYMENTS_RESOURCE)
  const canRecordNewPayment = computed(() => canRecordFor(purchase.value, paymentStatus.value))
  const isPaid = computed(() => paymentStatus.value === PAYMENT_STATUS.PAID)
  const choices = computed(() => source.activePurchases.value
    .filter(row => canRecordFor(row, source.paymentStatusOf(row)) || (canVoidFor(row) &&
      source.paymentsOf(row.Code).some(payment => String(payment.Status || 'Active').trim() === 'Active')))
    .map(row => ({
      value: row.Code,
      label: [row.Code, source.displaySupplierName(row)].filter(Boolean).join(' · ')
    })))

  const priorPayments = computed(() => {
    const row = purchase.value
    if (!row) return []
    const canVoid = canVoidFor(row)
    return source.paymentsOf(row.Code, { includeInactive: true }).map(payment => {
      const active = String(payment.Status || 'Active').trim() === 'Active'
      return {
        raw: payment,
        code: payment.Code,
        details: [payment.Date, payment.Mode, payment.Reference].filter(Boolean).join(' · '),
        amount: _C(Number(payment.Amount || 0), true, row.Currency, row.Currency),
        active,
        statusLabel: active ? 'Active' : 'Cancelled',
        canVoid: active && canVoid
      }
    })
  })

  const voidTarget = computed(() => priorPayments.value.find(payment => payment.code === voidCode.value))
  const disableVoid = computed(() => saving.value || !voidTarget.value?.canVoid)

  const balanceDue = computed(() => source.balanceDueOf(purchase.value))

  const summary = computed(() => {
    const row = purchase.value
    if (!row) return null
    return {
      code: row.Code,
      supplier: source.displaySupplierName(row),
      currency: row.Currency,
      total: _C(source.totalAmountOf(row), true, row.Currency, row.Currency),
      paid: _C(source.paidAmountOf(row.Code), true, row.Currency, row.Currency),
      balanceDue: _C(balanceDue.value, true, row.Currency, row.Currency),
      paymentStatus: paymentStatusLabel(paymentStatus.value),
      paymentColor: paymentStatusColor(paymentStatus.value)
    }
  })

  const evaluation = computed(() => {
    if (!purchase.value) return { valid: false, canCloseWithRoundOff: false, roundOffAmount: 0, message: '' }
    const res = evaluatePurchasePayment({
      totalAmount: source.totalAmountOf(purchase.value),
      priorPaid: source.paidAmountOf(purchase.value.Code),
      amount: Number(amount.value || 0),
      closeWithRoundOff: Boolean(closeWithRoundOff.value),
      currencyCode: purchase.value.Currency
    })
    return {
      ...res,
      valid: !res.error && !res.isOverTolerance,
      message: res.error || ''
    }
  })

  const canSubmit = computed(() => Boolean(
    canRecordNewPayment.value &&
    !voidBusy.value &&
    Number(amount.value || 0) > 0 &&
    evaluation.value.valid &&
    !gate.value
  ))

  const initForm = () => {
    date.value = todayIso()
    amount.value = balanceDue.value
    mode.value = 'Cash'
    reference.value = ''
    remarks.value = ''
    closeWithRoundOff.value = false
  }

  const select = value => {
    if (saving.value) return
    closeVoidDialog()
    code.value = value || ''
    initForm()
  }

  const stage = () => {
    if (voidBusy.value) return
    api.detachAll()
    gate.value = ''
    if (!canRecordNewPayment.value || Number(amount.value || 0) <= 0 || !evaluation.value.valid) return
    const nodes = buildRecordPaymentNodes(purchase.value, {
      date: date.value || todayIso(),
      amount: Number(amount.value || 0),
      mode: mode.value || 'Cash',
      reference: reference.value || '',
      remarks: remarks.value || '',
      closeWithRoundOff: Boolean(closeWithRoundOff.value),
      actorName: user.value?.name || '',
      source
    })
    const applied = api.applyNodes(nodes)
    gate.value = applied.message || ''
  }

  const openVoidDialog = (payment) => {
    if (!payment.canVoid || saving.value) return
    voidCode.value = payment.code
    voidError.value = ''
    voidDialogOpen.value = true
  }

  const closeVoidDialog = () => {
    if (voidBusy.value) return
    voidDialogOpen.value = false
    voidCode.value = ''
    voidError.value = ''
  }

  async function confirmVoidPayment () {
    if (disableVoid.value) return
    voidBusy.value = true
    voidError.value = ''
    let succeeded = false
    try {
      api.detachAll()
      const applied = api.applyNodes(buildVoidPaymentNodes(purchase.value, voidTarget.value.raw, { source }))
      if (!applied.valid) {
        voidError.value = applied.message
        return
      }
      const result = await api.run({ successMsg: applied.successMsg })
      succeeded = result.success
      if (!succeeded) voidError.value = 'The payment could not be cancelled.'
    } catch {
      voidError.value = 'The payment could not be cancelled.'
    } finally {
      voidBusy.value = false
      if (succeeded) {
        closeVoidDialog()
        initForm()
      }
      stage()
    }
  }

  return {
    code,
    bound,
    choices,
    purchase,
    canRecordNewPayment,
    isPaid,
    stockStatus,
    balanceDue,
    summary,
    priorPayments,
    voidTarget, voidDialogOpen, voidBusy, voidError, disableVoid,
    openVoidDialog, closeVoidDialog, confirmVoidPayment,
    date,
    amount,
    mode,
    modeOptions: PAYMENT_MODES,
    reference,
    remarks,
    closeWithRoundOff,
    evaluation,
    canSubmit,
    gate,
    select,
    clear: initForm,
    stage,
    saving,
    ui: useAQLConfig()
  }
}

function contextFor (api) {
  if (!contexts.has(api)) contexts.set(api, createContext(api))
  return contexts.get(api)
}

export function mountPurchaseRecordPayment ({ pageState: api, routeInfo }) {
  api.resetForResource(RESOURCE_NAME)
  const context = contextFor(api)
  watch(() => routeInfo.value.code || '', code => {
    context.bound.value = code
    context.select(code)
  }, { immediate: true })
  watch(
    [context.purchase, context.canRecordNewPayment, context.stockStatus, context.date, context.mode, context.reference,
      context.remarks, context.evaluation],
    context.stage,
    { immediate: true }
  )
}

export function usePurchaseRecordPaymentContext (props = {}) {
  const context = contextFor(inject('pageState'))
  const gutterSize = computed(() => props.gutter || context.ui.gutterFallback)
  return {
    ...context,
    gutterClass: computed(() => `q-gutter-y-${gutterSize.value}`),
    columnGutterClass: computed(() => `q-col-gutter-x-${gutterSize.value}`),
    gridClass: computed(() => `q-col-gutter-${gutterSize.value}`)
  }
}

export function purchaseRecordPaymentActions (api) {
  const context = contextFor(api)
  const backAction = { name: 'cancel', label: 'Back', icon: 'arrow_back' }
  return {
    get actions () { return context.canSubmit.value ? [backAction, 'submit'] : [backAction] },
    cancelLabel: backAction.label,
    cancelIcon: backAction.icon,
    submitLabel: 'Record Payment',
    submit: async () => {
      await nextTick()
      if (!context.canSubmit.value) {
        return { valid: false, message: context.gate.value || context.evaluation.value.message || 'Enter a valid payment amount.' }
      }
      return { successMsg: 'Payment recorded.', onSuccess: context.clear }
    }
  }
}
