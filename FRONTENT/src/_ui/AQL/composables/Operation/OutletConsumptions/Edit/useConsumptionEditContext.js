import { computed, inject, reactive, watch } from 'vue'
import { resolveFieldComponent } from 'src/_fields/useFieldResolver'
import { useRecord } from 'src/composables/resources/useRecord'
import { useOutletResource } from 'src/_resource/Master/Outlets/composables/useOutletResource'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { useOutletStorageResource } from 'src/_resource/Operation/OutletStorages/composables/useOutletStorageResource'
import {
  consumptionEditDraftItems,
  consumptionEditItemChanges
} from 'src/_resource/Operation/OutletConsumptionItems/composables/useConsumptionItemPayload'
import {
  CONSUMPTION_EDIT_CONTROL, buildConsumptionEditInitNodes, buildConsumptionEditMovementNodes,
  consumptionEditDerivations, liveShelfQty, maxEditableQty, validateConsumptionEditDraft
} from 'src/_resource/Operation/OutletConsumptions/composables/useConsumptionEdit'
import {
  progressColor, progressIcon, progressLabel
} from 'src/_resource/Operation/OutletConsumptions/composables/useConsumptionProgress'
import { parseAnyDate } from 'src/utils/dateHelpers'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'
import { useConsumptionEditAccess } from '../useConsumptionEditAccess'

const RESOURCE = 'OutletConsumptions'
const SOURCE_CHANGED = 'consumptionEditSourceChanged'
const EMPTY_ROWS = []
const dateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

export function useConsumptionEditContext (context = null) {
  const { pageState, resourceRecord } = context || {
    pageState: inject('pageState'),
    resourceRecord: inject('resourceRecord')
  }
  const ui = useAQLConfig()
  const { actorInputs, editAccess } = useConsumptionEditAccess()
  const records = useRecord()
  const { stockByOutletAndSku } = useOutletStorageResource()
  const mounted = pageState.useNode(RESOURCE).node
  const record = computed(() => resourceRecord.record.value)
  const code = computed(() => record.value?.Code || '')
  const comment = pageState.useControls(CONSUMPTION_EDIT_CONTROL.COMMENT, '', RESOURCE)
  const draftItems = pageState.useControls(CONSUMPTION_EDIT_CONTROL.ITEMS, EMPTY_ROWS, RESOURCE)
  const inputs = computed(() => ({
    ...actorInputs(),
    items: records.indexOf('OutletConsumptionItems', 'OutletConsumptionCode').get(code.value) || EMPTY_ROWS,
    movements: records.indexOf('OutletMovements', 'ReferenceCode').get(code.value) || EMPTY_ROWS,
    liveStockBySku: stockByOutletAndSku.value.get(record.value?.OutletCode)
  }))
  const gate = computed(() => editAccess(record.value, inputs.value))
  const sourceChanged = computed(() => pageState.getControls(SOURCE_CHANGED, '') === code.value && !!code.value)
  const lockReason = computed(() => {
    if (sourceChanged.value) return 'This record changed while you were editing. Go back and open it again.'
    if (!code.value) return resourceRecord.loading.value ? '' : 'This consumption could not be loaded.'
    return gate.value.reason
  })
  const canEdit = computed(() => !!code.value && mounted.value.code === code.value && !lockReason.value)
  const validate = () => {
    if (lockReason.value) return lockReason.value
    if (!canEdit.value) return 'This consumption is still loading.'
    const problem = validateConsumptionEditDraft(record.value, { ...inputs.value, draftItems: draftItems.value, comment: comment.value })
    if (problem) return problem
    return pageState.getRecord('EditHistory', RESOURCE) ? '' : 'This edit could not be saved.'
  }

  return { ui, record, code, gate, canEdit, lockReason, inputs, comment, draftItems, sourceChanged, validate }
}

export function mountConsumptionEdit ({ pageState, resourceRecord }) {
  pageState.resetForResource(RESOURCE)
  const { record, code, gate, inputs, comment, draftItems, sourceChanged } =
    useConsumptionEditContext({ pageState, resourceRecord })

  watch(
    [code, () => record.value?.EditHistory, () => gate.value.allowed, inputs],
    ([currentCode, history, allowed, options], [previousCode, previousHistory, wasAllowed, previousOptions]) => {
      if (pageState.meta.submitting) return
      const sameRecord = currentCode === previousCode
      if (!allowed || !currentCode) {
        if (pageState.hasNode(RESOURCE) || !sameRecord) pageState.resetForResource(RESOURCE)
        return
      }
      if (sameRecord && sourceChanged.value) return
      if (!sameRecord || !wasAllowed || !pageState.hasNode(RESOURCE)) {
        pageState.resetForResource(RESOURCE)
        pageState.applyNodes(buildConsumptionEditInitNodes(record.value, options))
        return
      }

      const latestItems = consumptionEditDraftItems(currentCode, options.items)
      const itemsChanged = consumptionEditItemChanges(currentCode, previousOptions.items, latestItems).length > 0
      if (itemsChanged || history !== previousHistory) {
        const dirty = comment.value || consumptionEditItemChanges(currentCode, previousOptions.items, draftItems.value).length
        pageState.resetForResource(RESOURCE)
        if (dirty) pageState.setControls(SOURCE_CHANGED, currentCode)
        else pageState.applyNodes(buildConsumptionEditInitNodes(record.value, options))
        return
      }

      const rules = consumptionEditDerivations(record.value, options)
      pageState.derive(rules)
      rules[0].handler(undefined, pageState)
    },
    { immediate: true }
  )
}

export function useConsumptionEditHeader () {
  const { ui, record, code } = useConsumptionEditContext()
  const { getOutlet } = useOutletResource()
  const records = useRecord()
  const header = computed(() => {
    const row = record.value
    if (!row?.Code) return null
    const date = parseAnyDate(row.Date)
    const linkedRestocks = records.indexOf('OutletRestocks', 'OutletConsumptionCode').get(code.value) || EMPTY_ROWS
    return {
      lines: [
        { label: 'Outlet', value: getOutlet(row.OutletCode)?.name || row.OutletCode },
        { label: 'Date', value: date ? dateLabel.format(date) : row.Date },
        { label: 'Code', value: row.Code },
        { label: 'Recorded by', value: row.Username }
      ],
      progress: { label: progressLabel(row.Progress), color: progressColor(row.Progress), icon: progressIcon(row.Progress) },
      hasRestocks: linkedRestocks.length > 0
    }
  })
  return { ui, header, rowDelay: (index) => ({ animationDelay: `${index * ui.rowStaggerMs}ms` }) }
}

export function useConsumptionEditItems () {
  const { ui, canEdit, code, inputs, draftItems } = useConsumptionEditContext()
  const { skuLabelText } = useSkuResource()
  const NumberField = resolveFieldComponent('number', 'edit')
  const inputRevisions = reactive(new Map())
  const savedQty = computed(() =>
    new Map(consumptionEditDraftItems(code.value, inputs.value.items).map(({ SKU, Qty }) => [SKU, Qty])))
  const quantityLimit = (sku) => maxEditableQty(inputs.value.liveStockBySku?.get(sku), savedQty.value.get(sku))
  const rows = computed(() => draftItems.value.map(({ SKU: sku, Qty: qty }) => ({
    sku,
    qty,
    name: skuLabelText(sku),
    shelf: `Live Shelf Qty: ${liveShelfQty(inputs.value.liveStockBySku?.get(sku), savedQty.value.get(sku), qty)}`,
    inputRevision: inputRevisions.get(sku) || 0,
    field: {
      label: 'Qty', min: 0, max: quantityLimit(sku), step: 'any',
      autofocus: inputRevisions.has(sku), style: { maxWidth: '100px' },
    }
  })))

  const setQty = (sku, value) => {
    const enteredQty = Number(value)
    if (!canEdit.value || !Number.isFinite(enteredQty)) return
    const qty = Math.max(0, Math.min(enteredQty, quantityLimit(sku)))
    // Reset the input's typed text even when the saved draft number stays the same.
    if (qty !== enteredQty) inputRevisions.set(sku, (inputRevisions.get(sku) || 0) + 1)
    draftItems.value = draftItems.value.map((line) => line.SKU === sku ? { SKU: sku, Qty: qty } : line)
  }
  return { ui, canEdit, rows, setQty, NumberField }
}

export function useConsumptionEditPicker () {
  const { ui, canEdit, inputs, draftItems } = useConsumptionEditContext()
  const { skuLabelOf } = useSkuResource()
  const listed = computed(() => new Set(draftItems.value.map((item) => item.SKU)))
  const options = computed(() => {
    const stock = inputs.value.liveStockBySku
    if (!stock) return []
    return Array.from(stock)
      .filter(([sku, qty]) => qty > 0 && !listed.value.has(sku))
      .map(([sku]) => ({ value: sku, ...skuLabelOf(sku) }))
  })
  const addItem = (sku) => {
    const stock = inputs.value.liveStockBySku?.get(sku)
    if (!canEdit.value || !(stock > 0) || listed.value.has(sku)) return
    draftItems.value = [...draftItems.value, { SKU: sku, Qty: Math.min(1, maxEditableQty(stock, 0)) }]
  }
  return { ui, canEdit, options, addItem }
}

export function useConsumptionEditComment () {
  const { ui, canEdit, comment } = useConsumptionEditContext()
  return { ui, canEdit, comment, TextareaField: resolveFieldComponent('textarea', 'edit') }
}

export function useConsumptionEditImpact () {
  const { ui, canEdit, record, code, inputs, draftItems } = useConsumptionEditContext()
  const { skuLabelText } = useSkuResource()
  const rows = computed(() => {
    if (!canEdit.value) return []
    const changes = consumptionEditItemChanges(code.value, inputs.value.items, draftItems.value)
    const bySku = new Map(changes.map((change) => [change.sku, change]))
    return buildConsumptionEditMovementNodes(record.value, changes, { movements: inputs.value.movements })
      .map(({ record: { SKU: sku, QtyChange: qty } }) => ({
        sku, name: skuLabelText(sku),
        transition: `${bySku.get(sku).from} → ${bySku.get(sku).to}`,
        delta: qty > 0 ? `+${qty}` : String(qty),
        color: qty > 0 ? 'positive' : 'negative'
      }))
  })
  return { ui, canEdit, rows }
}
