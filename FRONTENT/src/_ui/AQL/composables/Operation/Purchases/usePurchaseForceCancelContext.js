import { computed, inject, nextTick, ref, watch } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { useCurrency } from 'src/composables/useCurrency'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { useResourceReload } from 'src/composables/resources/useResourceReload'
import { RESOURCE_NAME, usePurchaseResource } from 'src/_resource/Operation/Purchases/composables/usePurchaseResource'
import { canForceCancelPurchase } from 'src/_resource/Operation/Purchases/composables/usePurchaseProgress'
import { buildForceCancelNodes } from 'src/_resource/Operation/Purchases/composables/usePurchasePayload'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

const contexts = new WeakMap()
const STOCK_MOVEMENTS = 'StockMovements'

function createContext (api) {
  const source = usePurchaseResource()
  const config = useResourceConfig(RESOURCE_NAME)
  const { user } = useAuth()
  const { _C } = useCurrency()
  const { reloadDependencies } = useResourceReload()

  const code = api.useControls('forceCancelPurchase', '')
  const confirmed = api.useControls('forceCancelConfirmed', false)
  const comment = api.useControls('forceCancelComment', '')
  const gate = api.useControls('forceCancelGate', '')
  const stockReady = ref(false)
  const stockError = ref('')

  const purchase = computed(() => source.getPurchase(code.value))
  const canUse = computed(() => Boolean(
    purchase.value && canForceCancelPurchase(purchase.value) && config.allowed('ForceCancel', RESOURCE_NAME, purchase.value)
  ))

  const overviewItems = computed(() => {
    const row = purchase.value
    if (!row) return []
    return [{
      code: row.Code,
      details: [row.Date, source.displaySupplierName(row), source.warehouseName(row.WarehouseCode)].filter(Boolean).join(' · '),
      total: _C(source.totalAmountOf(row), true, row.Currency, row.Currency)
    }]
  })

  const activePayments = computed(() => {
    const row = purchase.value
    if (!row) return []
    return source.paymentsOf(row.Code)
      .filter(payment => payment.Status === 'Active')
      .map(payment => ({
        code: payment.Code,
        details: [payment.Date, payment.Mode, payment.Reference].filter(Boolean).join(' · '),
        amount: _C(Number(payment.Amount || 0), true, row.Currency, row.Currency),
        actionCaption: 'Will Cancel'
      }))
  })

  const itemBreakdown = computed(() => {
    if (!purchase.value) return []
    return source.itemsOf(purchase.value.Code)
      .filter(item => item.Status === 'Active' && item.Progress !== 'CANCELLED')
      .map(item => {
        const stocked = Number(item.StockedQuantity || 0)
        const uom = source.skuUom(item.SKU)
        const ordered = [Number(item.Quantity || 0), uom].filter(value => value !== '').join(' ')
        return {
          code: item.Code,
          name: source.skuName(item.SKU),
          stocked,
          orderedCaption: `Ordered: ${ordered}`,
          deductLabel: stocked > 0 ? [`-${stocked}`, uom].filter(Boolean).join(' ') : '0',
          deductCaption: stocked > 0 ? 'Will Deduct' : 'Not Stocked'
        }
      })
  })

  const hasStockToDeduct = computed(() => itemBreakdown.value.some(item => item.stocked > 0))
  const stockMovements = computed(() => hasStockToDeduct.value ? source.stockMovementsOf(purchase.value.Code) : [])
  const stockLoadError = computed(() => hasStockToDeduct.value ? stockError.value : '')
  const stockLoading = computed(() => hasStockToDeduct.value &&
    (source.isLoading(STOCK_MOVEMENTS) || (!stockReady.value && !stockLoadError.value)))
  const stockCanSubmit = computed(() => !hasStockToDeduct.value || (stockReady.value && !stockLoading.value))
  const canSubmit = computed(() => Boolean(
    canUse.value &&
    stockCanSubmit.value &&
    confirmed.value &&
    String(comment.value || '').trim().length > 0 &&
    !gate.value
  ))

  const clear = () => {
    confirmed.value = false
    comment.value = ''
  }

  const loadStockMovements = async () => {
    stockReady.value = false
    stockError.value = ''
    try {
      const result = await reloadDependencies({ resources: [STOCK_MOVEMENTS] })
      stockReady.value = result.data?.synced?.includes(STOCK_MOVEMENTS) === true
    } catch {
      stockReady.value = false
    }
    if (!stockReady.value) stockError.value = 'Could not load stock movements. Open Force Cancel again to retry.'
  }

  const stage = () => {
    api.detachAll()
    gate.value = ''
    if (!canUse.value || !stockCanSubmit.value || !confirmed.value || !String(comment.value || '').trim()) return
    const nodes = buildForceCancelNodes(purchase.value, {
      actorName: user.value?.name || '',
      comment: String(comment.value || '').trim(),
      source
    })
    const applied = api.applyNodes(nodes)
    gate.value = applied.message || ''
  }

  return {
    code,
    purchase,
    canUse,
    overviewItems,
    activePayments,
    itemBreakdown,
    stockMovements,
    stockLoading,
    stockLoadError,
    stockCanSubmit,
    loadStockMovements,
    hasStockToDeduct,
    confirmed,
    comment,
    canSubmit,
    gate,
    clear,
    stage,
    saving: computed(() => api.meta.saving),
    ui: useAQLConfig()
  }
}

function contextFor (api) {
  if (!contexts.has(api)) contexts.set(api, createContext(api))
  return contexts.get(api)
}

export function mountPurchaseForceCancel ({ pageState: api, routeInfo }) {
  api.resetForResource(RESOURCE_NAME)
  const context = contextFor(api)
  watch(() => routeInfo.value.code || '', code => {
    context.code.value = code
    context.clear()
  }, { immediate: true })
  watch(context.hasStockToDeduct, hasStock => {
    if (hasStock) void context.loadStockMovements()
  }, { immediate: true })
  watch([
    context.purchase, context.confirmed, context.comment, context.stockMovements,
    context.activePayments, context.itemBreakdown, context.stockCanSubmit
  ], context.stage, { immediate: true })
}

export function usePurchaseForceCancelContext (props = {}) {
  const context = contextFor(inject('pageState'))
  const gutterSize = computed(() => props.gutter || context.ui.gutterFallback)
  return {
    ...context,
    gutterClass: computed(() => `q-gutter-y-${gutterSize.value}`),
    inlineGutterClass: computed(() => `q-gutter-x-${gutterSize.value}`)
  }
}

export function purchaseForceCancelActions (api) {
  const context = contextFor(api)
  const backAction = { name: 'cancel', label: 'Back', icon: 'arrow_back' }
  return {
    get actions () { return context.canSubmit.value ? [backAction, 'submit'] : [backAction] },
    cancelLabel: backAction.label,
    cancelIcon: backAction.icon,
    submitLabel: 'Force Cancel Purchase',
    submit: async () => {
      await nextTick()
      if (!context.canSubmit.value) {
        const message = context.stockLoadError.value || context.gate.value || (context.stockLoading.value
          ? 'Stock movements are loading.'
          : 'Confirm cancellation and enter a reason.')
        return { valid: false, message }
      }
      return { successMsg: 'Purchase force-cancelled.', onSuccess: context.clear }
    }
  }
}
