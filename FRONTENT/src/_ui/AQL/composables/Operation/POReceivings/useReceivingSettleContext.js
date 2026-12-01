import { computed, inject, nextTick, watch } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { isActionVisible, useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { RESOURCE_NAME, ITEMS_RESOURCE, usePOReceivingResource } from 'src/_resource/Operation/POReceivings/composables/usePOReceivingResource'
import { buildReceivingItemsSettlementNodes } from 'src/_resource/Operation/POReceivings/composables/usePOReceivingPayload'
import {
  SETTLEMENT_ACTIONS, canSettleItem, canSettle, settlementKey, progressLabel, progressColor,
  itemProgressLabel, itemProgressColor, resolutionLabel, resolutionColor
} from 'src/_resource/Operation/POReceivings/composables/usePOReceivingProgress'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

const contexts = new WeakMap()
const EMPTY_SELECTION = { key: '', codes: [] }
const names = Object.keys(SETTLEMENT_ACTIONS)
const BOUND = 'settleBoundReceiving'
const RECEIVING = 'settleReceiving'
const SELECTION = 'settleSelection'
const ACTION = 'settleAction'
const COMMENT = 'settleComment'
const GATE = 'settleGate'

function createContext (api) {
  const source = usePOReceivingResource()
  const config = useResourceConfig(RESOURCE_NAME)
  const itemConfig = useResourceConfig(ITEMS_RESOURCE)
  const { user } = useAuth()
  const code = api.useControls(RECEIVING, '')
  const bound = api.useControls(BOUND, '')
  const selection = api.useControls(SELECTION, EMPTY_SELECTION)
  const action = api.useControls(ACTION, '')
  const comment = api.useControls(COMMENT, '')
  const gate = api.useControls(GATE, '')
  const receiving = computed(() => source.getReceiving(code.value))
  const canUse = computed(() => config.allowed('SettleItems', RESOURCE_NAME, receiving.value))
  const choices = computed(() => source.settlementReceivings.value
    .filter(row => config.allowed('SettleItems', RESOURCE_NAME, row))
    .map(row => ({
      value: row.Code, label: [row.Code, source.supplierName(row.SupplierCode)].filter(Boolean).join(' · ')
    })))
  const details = computed(() => {
    const row = receiving.value
    if (!row) return null
    return {
      code: row.Code, label: [row.PurchaseOrderCode, source.supplierName(row.SupplierCode),
        source.warehouseName(row.WarehouseCode)].filter(Boolean).join(' · '),
      progress: progressLabel(row.Progress), color: progressColor(row.Progress)
    }
  })
  const actionConfigs = computed(() => new Map(itemConfig.additionalActions.value
    .filter(entry => entry.kind === 'mutate' && names.includes(entry.action)).map(entry => [entry.action, entry])))
  const eligible = computed(() => {
    const rows = new Map()
    if (!canUse.value || !canSettle(receiving.value)) return rows
    for (const item of source.itemsOf(code.value)) {
      const actions = names.filter(name => {
        const entry = actionConfigs.value.get(name)
        return entry && canSettleItem(item, SETTLEMENT_ACTIONS[name]) &&
          itemConfig.allowed(name, ITEMS_RESOURCE, item) && isActionVisible(entry, item)
      })
      if (actions.length) rows.set(item.Code, { key: settlementKey(item), actions })
    }
    return rows
  })
  const selectedCodes = computed(() => selection.value.codes.filter(code => eligible.value.get(code)?.key === selection.value.key))
  const chosen = computed(() => new Set(selectedCodes.value))
  const actions = computed(() => {
    if (!selectedCodes.value.length) return []
    return names.filter(name => selectedCodes.value.every(code => eligible.value.get(code).actions.includes(name)))
      .map(value => ({ value, label: actionConfigs.value.get(value)?.label || value }))
  })
  const selectedAction = computed(() => actions.value.length === 1 ? actions.value[0].value
    : actions.value.some(entry => entry.value === action.value) ? action.value : '')
  const rows = computed(() => source.itemsOf(code.value).map(row => {
    const item = eligible.value.get(row.Code)
    return {
      code: row.Code, name: source.skuName(row.SKU), qty: [row.Quantity, row.UOM].filter(Boolean).join(' '),
      type: row.Type, resolution: resolutionLabel(row.Resolution), resolutionColor: resolutionColor(row.Resolution),
      progress: itemProgressLabel(row.Progress), progressColor: itemProgressColor(row.Progress), comment: row.Comment,
      checked: chosen.value.has(row.Code), disabled: !item || Boolean(chosen.value.size && item.key !== selection.value.key)
    }
  }))
  const canSubmit = computed(() => Boolean(selectedAction.value && chosen.value.size && !gate.value))
  const clear = () => {
    selection.value = EMPTY_SELECTION
    action.value = ''
    comment.value = ''
  }
  const select = value => {
    if (api.meta.saving) return
    code.value = value || ''
    clear()
  }
  const toggle = (code, checked) => {
    if (api.meta.saving) return
    const item = eligible.value.get(code)
    const current = selectedCodes.value
    if (!item || (current.length && item.key !== selection.value.key)) return
    const codes = checked ? [...new Set([...current, code])] : current.filter(value => value !== code)
    selection.value = codes.length ? { key: item.key, codes } : EMPTY_SELECTION
    if (!codes.length) action.value = ''
  }
  const stage = () => {
    api.detachAll()
    gate.value = ''
    if (!selectedAction.value || !selectedCodes.value.length) return
    const nodes = buildReceivingItemsSettlementNodes({
      receiving: receiving.value, itemCodes: selectedCodes.value, action: selectedAction.value,
      comment: comment.value, actorName: user.value?.name || '', source
    })
    const applied = api.applyNodes(nodes)
    gate.value = applied.message || ''
  }
  return {
    code, bound, choices, details, rows, actions, selectedAction, selection, selectedCodes, receiving, canUse, canSubmit, gate,
    comment, action, toggle, select, clear, stage, saving: computed(() => api.meta.saving),
    open: computed(() => canSettle(receiving.value)),
    ui: useAQLConfig()
  }
}

function contextFor (api) {
  if (!contexts.has(api)) contexts.set(api, createContext(api))
  return contexts.get(api)
}

export function mountReceivingSettlement ({ pageState: api, routeInfo }) {
  api.resetForResource(RESOURCE_NAME)
  const context = contextFor(api)
  watch(() => routeInfo.value.code || '', code => {
    context.bound.value = code
    context.select(code)
  }, { immediate: true })
  watch([context.receiving, context.selectedCodes, context.selectedAction, context.comment], context.stage, { immediate: true })
}

export function useReceivingSettleContext (props = {}) {
  const context = contextFor(inject('pageState'))
  return { ...context, gutterClass: computed(() => `q-gutter-y-${props.gutter || context.ui.gutterFallback}`) }
}

export function receivingSettlementActions (api) {
  const context = contextFor(api)
  return {
    get actions () { return context.canSubmit.value ? ['cancel', 'submit'] : ['cancel'] },
    submitLabel: 'Apply Settlement',
    submit: async () => {
      await nextTick()
      if (!context.canSubmit.value) return { valid: false, message: context.gate.value || 'Select items and a settlement action.' }
      return { successMsg: 'Receiving items updated.', onSuccess: context.clear }
    }
  }
}
