import { computed, inject, nextTick, watch } from 'vue'
import { useAuth } from 'src/composables/core/useAuth'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { resolveFieldComponent } from 'src/_fields/useFieldResolver'
import { toDateOnly } from 'src/utils/dateHelpers'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import {
  canReceive, progressLabel as orderLabel, progressColor as orderColor
} from 'src/_resource/Operation/PurchaseOrders/composables/usePurchaseOrderProgress'
import { RESOURCE_NAME, usePOReceivingResource } from 'src/_resource/Operation/POReceivings/composables/usePOReceivingResource'
import {
  ACCEPTED, REJECTED, REJECTION_RESOLUTIONS, isEditable, resolutionLabel
} from 'src/_resource/Operation/POReceivings/composables/usePOReceivingProgress'
import {
  isEnteredItem, newRejection, receivingItemSummary, seedInspectionEntries
} from 'src/_resource/Operation/POReceivings/composables/usePOReceivingInspection'
import {
  buildPOReceivingInitNodes, validatePOReceivingPage, receivingSaveSources,
  FORM_ENTRIES, FORM_GATE, FORM_SOURCE_CHANGED, CONFIRM_ON_CREATE, CONFIRMATION_COMMENT
} from 'src/_resource/Operation/POReceivings/composables/usePOReceivingPayload'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

const READY = 'receivingFormReady'
const EDITING = 'receivingFormEditing'
const ORIGINAL_CODE = 'receivingFormCode'
const SHOW_ERRORS = 'receivingShowErrors'
const read = (api, key, fallback) => api.getControls(key, fallback, RESOURCE_NAME)
const write = (api, key, value) => api.setControls(key, value, RESOURCE_NAME)
const stepOf = api => api.meta.currentStep || 1
const bindings = new WeakMap()

export const receivingWizard = {
  persist: false,
  contents: ['ReceivingDetails', 'ReceivingItemEntries', 'ReceivingReviewDetails', 'ReceivingReviewItems', 'ReceivingReviewSummary'],
  PropsContent: ({ gutter }) => ({ gutter }),
  PropsReceivingDetails: { step: 1 },
  PropsReceivingItemEntries: { step: 2 },
  PropsReceivingReviewDetails: { step: 3 },
  PropsReceivingReviewItems: { step: 3 },
  PropsReceivingReviewSummary: { step: 3 }
}

export function mountReceivingForm ({ pageState: api, resourceConfig, resourceRecord, routeInfo }, editing = false) {
  const source = usePOReceivingResource()
  const { user } = useAuth()
  const code = routeInfo.value.code || ''
  const query = routeInfo.value.query || {}
  const prefill = String(query.PurchaseOrderCode || query.purchaseOrderCode || query.orderCode || query.po || '')
  api.resetForResource(RESOURCE_NAME)
  api.setControls(EDITING, editing)
  api.setControls(ORIGINAL_CODE, code)
  let revision = 0
  watch(() => receivingSaveSources(source, api.getRecord('PurchaseOrderCode', RESOURCE_NAME), code), () => {
    if (api.getControls(READY, false)) write(api, FORM_SOURCE_CHANGED, ++revision)
  })

  const seed = receiving => {
    const result = api.applyNodes(buildPOReceivingInitNodes({
      receiving, orderCode: prefill, actorName: user.value?.name || '', source,
      confirmOnCreate: resourceConfig.allowed('Confirm')
    }))
    api.setControls(READY, result.valid)
  }
  if (editing) {
    watch(() => {
      const receiving = resourceRecord.record.value
      const order = source.getPurchaseOrder(receiving?.PurchaseOrderCode)
      const hasItems = receiving && source.itemsOf(receiving.Code).length > 0
      const hasOrderLines = order && source.orderItemsOf(order.Code).length > 0
      return { receiving, hasItems, hasOrderLines }
    }, ({ receiving, hasItems, hasOrderLines }) => {
      if (!api.getControls(READY, false) && isEditable(receiving) && hasItems && hasOrderLines &&
        resourceConfig.allowed('update', RESOURCE_NAME, receiving)) seed(receiving)
    }, { immediate: true })
    return
  }

  seed(null)
  if (prefill) {
    watch(() => source.getPurchaseOrder(prefill)?.Progress, () => {
      if (!api.getRecord('PurchaseOrderCode', RESOURCE_NAME) && canReceive(source.getPurchaseOrder(prefill))) {
        api.setRecord('PurchaseOrderCode', prefill, RESOURCE_NAME)
      }
    }, { immediate: true })
  }
  watch(() => source.orderItemsOf(api.getRecord('PurchaseOrderCode', RESOURCE_NAME)), lines => {
    if (lines.length && !read(api, FORM_ENTRIES, []).length) {
      write(api, FORM_ENTRIES, seedInspectionEntries(lines, [], row => source.balanceOf(row).remaining))
    }
  })
}

export function receivingFormActions (api, editing = false) {
  const source = usePOReceivingResource()
  const validate = step => {
    const { message, errors } = validatePOReceivingPage(api, source, step)
    api.setControls(SHOW_ERRORS, message ? { step, itemKeys: [...errors.keys()] } : null)
    if (message) return { valid: false, message }
  }
  return {
    showFormActions: () => api.getControls(READY, false) && (!editing || isEditable(source.getReceiving(api.getControls(ORIGINAL_CODE)))),
    get actions () {
      if (stepOf(api) === 3) return ['back', 'submit']
      return stepOf(api) === 2 ? ['back', 'next'] : ['cancel', 'next']
    },
    submitLabel: () => editing ? 'Save Changes' : read(api, CONFIRM_ON_CREATE, false) ? 'Confirm Receiving' : 'Save Draft',
    successMessage: 'Receiving saved.',
    next: () => validate(stepOf(api)),
    submit: async () => {
      await nextTick()
      if (editing && !isEditable(source.getReceiving(api.getControls(ORIGINAL_CODE)))) {
        return { valid: false, message: 'This receiving is no longer a draft.' }
      }
      const error = validate(3)
      const gate = read(api, FORM_GATE, '')
      return error || (gate ? { valid: false, message: gate } : undefined)
    }
  }
}

const resolutionOptions = REJECTION_RESOLUTIONS.map(value => ({ value, label: resolutionLabel(value) }))
const quantityConfig = { min: 0, step: 'any', hideBottomSpace: true }
const withError = (config, message) => ({ ...config, error: Boolean(message), errorMessage: message || '' })

function buildFormBindings (api) {
  const source = usePOReceivingResource()
  const { skuLabelOf } = useSkuResource()
  const config = useResourceConfig(RESOURCE_NAME)
  const record = computed(() => api.getRecord(null, RESOURCE_NAME) || {})
  const entries = computed(() => read(api, FORM_ENTRIES, []))
  const editing = computed(() => api.getControls(EDITING, false))
  const originalCode = computed(() => api.getControls(ORIGINAL_CODE, ''))
  const original = computed(() => source.getReceiving(originalCode.value))
  const ready = computed(() => api.getControls(READY, false) && (!editing.value || isEditable(original.value)))
  const order = computed(() => source.getPurchaseOrder(record.value.PurchaseOrderCode))
  const orderItems = computed(() => source.orderItemsOf(order.value?.Code))
  const progress = computed(() => ({ label: orderLabel(order.value?.Progress), color: orderColor(order.value?.Progress) }))
  const errors = computed(() => {
    const visibility = api.getControls(SHOW_ERRORS)
    if (!visibility) return { header: {}, errors: new Map() }
    const result = validatePOReceivingPage(api, source, visibility.step)
    const itemKeys = new Set(visibility.itemKeys)
    for (const key of result.errors.keys()) {
      if (!itemKeys.has(key)) result.errors.delete(key)
    }
    return result
  })
  const set = (field, value) => api.setRecord(field, value, RESOURCE_NAME)
  const headers = computed(() => new Set(config.resourceHeaders.value))
  const canConfirm = computed(() => !editing.value && config.allowed('Confirm'))
  const details = computed(() => [
    { label: 'Purchase Order', value: record.value.PurchaseOrderCode },
    { label: 'Supplier', value: source.supplierName(order.value?.SupplierCode) },
    { label: 'Warehouse', value: source.warehouseName(order.value?.ShipToWarehouseCode) },
    { label: 'Expected Delivery', value: toDateOnly(order.value?.ExpectedDeliveryDate) }
  ])
  const reviewDetails = computed(() => [...details.value, { label: 'Receiving Date', value: record.value.Date },
    { label: 'Supplier Reference', value: record.value.SupplierReference }, { label: 'Remarks', value: record.value.Remarks }
  ].filter(entry => entry.value))
  const lineDetails = computed(() => orderItems.value.map(row => {
    const label = skuLabelOf(row.SKU)
    const { remaining } = source.balanceOf(row, originalCode.value)
    return { code: row.Code, primary: label.primary, secondary: label.secondary, uom: row.UOM || label.uom, remaining }
  }))
  const lines = computed(() => {
    const byLine = new Map()
    for (const row of entries.value) {
      if (!byLine.has(row.PurchaseOrderItemCode)) byLine.set(row.PurchaseOrderItemCode, [])
      byLine.get(row.PurchaseOrderItemCode).push(row)
    }
    const errorOf = (row, key) => errors.value.errors.get(row?.key)?.[key]
    return lineDetails.value.map(line => {
      const rows = byLine.get(line.code) || []
      const accepted = rows.find(row => row.Type === ACCEPTED)
      const rejected = rows.filter(row => row.Type === REJECTED).map(row => ({
        ...row,
        qtyConfig: withError({ ...quantityConfig, label: 'Qty' }, errorOf(row, 'Quantity')),
        resolutionConfig: withError({ options: resolutionOptions, label: 'Resolution', hideBottomSpace: true }, errorOf(row, 'Resolution')),
        commentConfig: withError({ label: 'Rejection Reason', rows: 2, hideBottomSpace: true }, errorOf(row, 'Comment'))
      }))
      const liveRemaining = line.remaining - (Number(accepted?.Quantity) || 0)
      return {
        ...line, accepted, rejected, liveRemaining,
        remainingCaption: `${liveRemaining < 0 ? 'Excess' : 'Remaining'}: ${Math.abs(liveRemaining)} ${line.uom}`,
        qtyConfig: withError({ ...quantityConfig, label: 'Accepted' }, errorOf(accepted, 'Quantity'))
      }
    })
  })
  const orphaned = computed(() => {
    const known = new Set(orderItems.value.map(row => row.Code))
    return entries.value.filter(row => !known.has(row.PurchaseOrderItemCode))
  })
  const entered = computed(() => entries.value.filter(isEnteredItem))
  const review = computed(() => {
    const byCode = new Map(lineDetails.value.map(line => [line.code, line]))
    return entered.value.map(row => {
      const line = byCode.get(row.PurchaseOrderItemCode)
      return { ...row, title: line?.primary || row.PurchaseOrderItemCode, uom: line?.uom, resolution: resolutionLabel(row.Resolution) }
    })
  })
  const result = computed(() => receivingItemSummary(entered.value))
  const options = computed(() => source.orderOptions.value)
  let serial = 0
  const addRejection = code => write(api, FORM_ENTRIES, [...entries.value, newRejection(code, `rejection:${++serial}`)])
  const updateEntry = (key, field, value) => {
    if (!key) return
    write(api, FORM_ENTRIES, entries.value.map(row => row.key === key ? { ...row, [field]: value } : row))
  }
  const removeEntry = key => write(api, FORM_ENTRIES, entries.value.filter(row => row.key !== key))
  return {
    ui: useAQLConfig(), step: computed(() => stepOf(api)), record, editing, original, ready, canConfirm, headers, options,
    errors, details, reviewDetails, progress, lines, orphaned, review, result,
    orderReadable: computed(() => source.canReadOrders), loading: computed(() => source.isLoading(RESOURCE_NAME)),
    confirm: computed(() => read(api, CONFIRM_ON_CREATE, false)), comment: computed(() => read(api, CONFIRMATION_COMMENT, '')),
    setConfirm: value => write(api, CONFIRM_ON_CREATE, value), setComment: value => write(api, CONFIRMATION_COMMENT, value),
    updateEntry, addRejection, removeEntry, set,
    input: type => resolveFieldComponent(type, 'add')
  }
}

export function useReceivingFormContext (props = {}) {
  const api = inject('pageState')
  if (!bindings.has(api)) bindings.set(api, buildFormBindings(api))
  const form = bindings.get(api)
  return {
    ...form, visible: computed(() => form.ready.value && (!props.step || props.step === form.step.value)),
    gutterClass: computed(() => `q-gutter-y-${props.gutter || form.ui.gutterFallback}`)
  }
}
