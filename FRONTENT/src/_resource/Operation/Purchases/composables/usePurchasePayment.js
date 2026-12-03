import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { PAYMENT_STATUS, RESOURCE_NAME, derivePaymentStatus } from './usePurchaseProgress'
import { purchaseTotalOf } from './usePurchaseTotals'

const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

const round2 = (v) => Math.round((num(v) + Number.EPSILON) * 100) / 100

export function getPaymentRoundOffMultiplier () {
  const { config } = useResourceConfig(RESOURCE_NAME)
  const settings = config.value?.settings
  let raw
  if (Array.isArray(settings)) {
    raw = settings.find((s) => s?.name === 'PaymentRoundOffMultiplier')?.value
  } else if (settings && typeof settings === 'object') {
    raw = settings.PaymentRoundOffMultiplier
  }
  if (raw === undefined || raw === null || raw === '') return 5
  const parsed = Number(raw)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 5
}

export function getPaymentRoundOffTolerance (currencyCode = '') {
  const multiplier = getPaymentRoundOffMultiplier()
  if (multiplier <= 0) return 0
  const { getCurrency } = useCurrencyResource()
  const curr = getCurrency(currencyCode)
  const interval = Number(curr?.roundingInterval ?? curr?.RoundingInterval)
  const roundingInterval = Number.isFinite(interval) && interval > 0 ? interval : 0.01
  return round2(roundingInterval * multiplier)
}

export function evaluatePurchasePayment ({
  totalAmount = 0,
  priorPaid = 0,
  amount = 0,
  closeWithRoundOff = false,
  currencyCode = ''
} = {}) {
  const total = Math.max(0, round2(totalAmount))
  const paidBefore = Math.max(0, round2(priorPaid))
  const pay = Math.max(0, round2(amount))
  const totalPaid = round2(paidBefore + pay)
  const diff = round2(totalPaid - total)
  const multiplier = getPaymentRoundOffMultiplier()
  const tolerance = getPaymentRoundOffTolerance(currencyCode)

  const isOverTolerance = diff > tolerance
  const canCloseWithRoundOff = tolerance > 0 && diff < 0 && Math.abs(diff) <= tolerance

  let roundOffAmount = 0
  let error = ''

  if (isOverTolerance) {
    error = tolerance > 0
      ? `Payment exceeds total by more than allowed round-off tolerance (${tolerance}).`
      : 'Payment cannot exceed total amount.'
  } else if (diff > 0) {
    roundOffAmount = diff
  } else if (canCloseWithRoundOff && closeWithRoundOff) {
    roundOffAmount = diff
  }

  const paymentStatus = derivePaymentStatus(total, totalPaid, roundOffAmount)
  const balanceDue = paymentStatus === PAYMENT_STATUS.PAID
    ? 0
    : round2(Math.max(0, total - totalPaid))

  return {
    totalPaid,
    diff,
    tolerance,
    multiplier,
    isOverTolerance,
    canCloseWithRoundOff,
    roundOffAmount,
    paymentStatus,
    balanceDue,
    error
  }
}

export function paidAmountOf (payments = []) {
  const active = payments.filter(payment => payment && String(payment.Status || 'Active').trim() === 'Active')
  return round2(active.reduce((sum, payment) => sum + num(payment.Amount), 0))
}

export function paymentStatusOf (purchase, payments) {
  return derivePaymentStatus(purchaseTotalOf(purchase), paidAmountOf(payments), purchase?.RoundOffAmount)
}

export function balanceDueOf (purchase, payments) {
  if (!purchase || paymentStatusOf(purchase, payments) === PAYMENT_STATUS.PAID) return 0
  return Math.max(0, round2(purchaseTotalOf(purchase) - paidAmountOf(payments)))
}

export function usePurchasePayment () {
  return {
    getPaymentRoundOffMultiplier,
    getPaymentRoundOffTolerance,
    evaluatePurchasePayment,
    paidAmountOf,
    paymentStatusOf,
    balanceDueOf
  }
}
