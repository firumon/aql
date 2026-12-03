import { computed, inject, nextTick, watch } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { RESOURCE_NAME, usePurchaseResource } from 'src/_resource/Operation/Purchases/composables/usePurchaseResource'
import { canPostStock, stockStatusLabel, stockStatusColor } from 'src/_resource/Operation/Purchases/composables/usePurchaseProgress'
import { buildPostStockNodes } from 'src/_resource/Operation/Purchases/composables/usePurchasePayload'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

const contexts = new WeakMap()

function createContext (api) {
  const source = usePurchaseResource()
  const config = useResourceConfig(RESOURCE_NAME)
  const { user } = useAuth()
  const code = api.useControls('postStockPurchase', '')
  const bound = api.useControls('postStockBoundPurchase', '')
  const warehouseCode = api.useControls('postStockWarehouse', '')
  const entriesMap = api.useControls('postStockEntries', {})
  const gate = api.useControls('postStockGate', '')

  const purchase = computed(() => source.getPurchase(code.value))
  const stockStatus = computed(() => source.stockStatusOf(purchase.value?.Code))
  const paymentStatus = computed(() => source.paymentStatusOf(purchase.value))
  const canUse = computed(() =>
    canPostStock(purchase.value, stockStatus.value) && config.allowed('PostStock', RESOURCE_NAME, purchase.value)
  )
  const choices = computed(() => source.activePurchases.value
    .filter(row => canPostStock(row, source.stockStatusOf(row.Code)) && config.allowed('PostStock', RESOURCE_NAME, row))
    .map(row => ({
      value: row.Code,
      label: [row.Code, source.displaySupplierName(row)].filter(Boolean).join(' · ')
    })))

  const details = computed(() => {
    const row = purchase.value
    if (!row) return null
    return {
      code: row.Code,
      supplier: source.displaySupplierName(row),
      warehouse: source.warehouseName(row.WarehouseCode),
      stockStatus: stockStatusLabel(stockStatus.value),
      stockColor: stockStatusColor(stockStatus.value)
    }
  })

  const needsWarehouse = computed(() => Boolean(purchase.value && !String(purchase.value.WarehouseCode || '').trim()))
  const effectiveWarehouseCode = computed(() => String(purchase.value?.WarehouseCode || warehouseCode.value || '').trim())

  const storageOptions = computed(() => {
    const options = new Map(source.storageOptionsOf(effectiveWarehouseCode.value).map((option) => [option.value, option]))
    for (const entry of Object.values(entriesMap.value)) {
      const name = String(entry.storageName ?? '').trim()
      if (name && !options.has(name)) options.set(name, { label: name, value: name })
    }
    return [...options.values()]
  })

  const rows = computed(() => {
    if (!purchase.value) return []
    return source.itemsOf(purchase.value.Code)
      .filter(item => item.Status === 'Active' && item.Progress !== 'CANCELLED')
      .map(item => {
        const total = Number(item.Quantity || 0)
        const stocked = Number(item.StockedQuantity || 0)
        const remaining = Math.max(0, total - stocked)
        const entry = entriesMap.value[item.Code] || { qty: remaining, storageName: '_default' }
        const qty = Number(entry.qty ?? 0)
        const invalid = qty < 0 || qty > remaining
        return {
          code: item.Code,
          sku: item.SKU,
          name: source.skuName(item.SKU),
          uom: source.skuUom(item.SKU),
          total,
          stocked,
          remaining,
          qty,
          storageName: entry.storageName ?? '_default',
          invalid,
          errorMsg: qty > remaining ? `Max ${remaining}` : (qty < 0 ? 'Must be >= 0' : '')
        }
      })
  })

  const hasInvalidQty = computed(() => rows.value.some(r => r.invalid))
  const selectedEntries = computed(() => rows.value
    .filter(r => r.remaining > 0 && r.qty > 0 && !r.invalid)
    .map(r => ({ Code: r.code, QtyToPost: r.qty, StorageName: String(r.storageName || '_default').trim() || '_default' })))

  const canSubmit = computed(() => Boolean(
    canUse.value &&
    effectiveWarehouseCode.value &&
    selectedEntries.value.length > 0 &&
    !hasInvalidQty.value &&
    !gate.value
  ))

  const initEntries = () => {
    if (!purchase.value) {
      entriesMap.value = {}
      warehouseCode.value = ''
      return
    }
    warehouseCode.value = String(purchase.value.WarehouseCode || '').trim()
    const next = {}
    for (const item of source.itemsOf(purchase.value.Code)) {
      if (item.Status !== 'Active' || item.Progress === 'CANCELLED') continue
      const remaining = Math.max(0, Number(item.Quantity || 0) - Number(item.StockedQuantity || 0))
      if (remaining > 0) next[item.Code] = { qty: remaining, storageName: '_default' }
    }
    entriesMap.value = next
  }

  const select = value => {
    if (api.meta.saving) return
    code.value = value || ''
    initEntries()
  }

  const setEntry = (itemCode, patch) => {
    if (api.meta.saving) return
    const current = entriesMap.value[itemCode] || { qty: 0, storageName: '_default' }
    entriesMap.value = { ...entriesMap.value, [itemCode]: { ...current, ...patch } }
  }

  const stage = () => {
    api.detachAll()
    gate.value = ''
    if (!canUse.value || !effectiveWarehouseCode.value || !selectedEntries.value.length || hasInvalidQty.value) return
    const nodes = buildPostStockNodes(purchase.value, {
      warehouseCode: effectiveWarehouseCode.value,
      entries: selectedEntries.value,
      actorName: user.value?.name || '',
      source
    })
    const applied = api.applyNodes(nodes)
    gate.value = applied.message || ''
  }

  return {
    code,
    bound,
    choices,
    details,
    purchase,
    canUse,
    paymentStatus,
    needsWarehouse,
    warehouseCode,
    warehouseOptions: source.warehouseOptions,
    storageOptions,
    rows,
    canSubmit,
    gate,
    select,
    setEntry,
    stage,
    clear: initEntries,
    saving: computed(() => api.meta.saving),
    ui: useAQLConfig()
  }
}

function contextFor (api) {
  if (!contexts.has(api)) contexts.set(api, createContext(api))
  return contexts.get(api)
}

export function mountPurchasePostStock ({ pageState: api, routeInfo }) {
  api.resetForResource(RESOURCE_NAME)
  const context = contextFor(api)
  watch(() => routeInfo.value.code || '', code => {
    context.bound.value = code
    context.select(code)
  }, { immediate: true })
  watch(
    [context.purchase, context.canUse, context.warehouseCode, context.rows, context.paymentStatus],
    context.stage, { immediate: true, deep: true }
  )
}

export function usePurchasePostStockContext (props = {}) {
  const context = contextFor(inject('pageState'))
  const gutterSize = computed(() => props.gutter || context.ui.gutterFallback)
  return {
    ...context,
    gutterClass: computed(() => `q-gutter-y-${gutterSize.value}`),
    columnGutterClass: computed(() => `q-col-gutter-x-${gutterSize.value}`)
  }
}

export function purchasePostStockActions (api) {
  const context = contextFor(api)
  const backAction = { name: 'cancel', label: 'Back', icon: 'arrow_back' }
  return {
    get actions () { return context.canSubmit.value ? [backAction, 'submit'] : [backAction] },
    cancelLabel: backAction.label,
    cancelIcon: backAction.icon,
    submitLabel: 'Post Stock',
    submit: async () => {
      await nextTick()
      if (!context.canSubmit.value) {
        return { valid: false, message: context.gate.value || 'Select a warehouse and enter valid stock quantities.' }
      }
      return { successMsg: 'Stock posted to warehouse.', onSuccess: context.clear }
    }
  }
}
