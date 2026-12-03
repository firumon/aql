import { resourceRow, useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { batchRef } from 'src/utils/appHelpers'
import { toDateOnly } from 'src/utils/dateHelpers'
import {
  DEFAULT_STORAGE,
  INTO_WAREHOUSE,
  OUT_OF_WAREHOUSE,
  STOCK_REFERENCE,
  buildStockMovementNodes,
  stockMovementRow
} from 'src/_resource/Operation/StockMovements/composables/useStockMovementPayload'
import {
  RESOURCE_NAME,
  ITEMS_RESOURCE,
  PAYMENTS_RESOURCE,
  PURCHASE_PROGRESS,
  PAYMENT_STATUS,
  PURCHASE_ITEM_PROGRESS,
  deriveItemStockProgress,
  deriveStockStatus,
  deriveParentProgress,
  buildProgressStamp,
  canConfirmPurchase,
  canCancelPurchase,
  canForceCancelPurchase,
  canPostStock,
  canRecordPayment
} from './usePurchaseProgress'
import { calculatePurchaseTotals, normalizeTaxInclusive, purchaseTotalOf } from './usePurchaseTotals'
import { balanceDueOf, evaluatePurchasePayment, paidAmountOf, paymentStatusOf } from './usePurchasePayment'

const text = (v) => String(v ?? '').trim()
const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}
const today = () => toDateOnly(new Date())
const invalid = (message) => [{ valid: false, message }]

export const WALK_IN_PAYMENT_PERMISSION_MESSAGE = 'You need RecordPayment access to confirm a walk-in purchase. You can save it as a draft.'

export const PURCHASE_CONTROLS = {
  CONFIRM_ON_CREATE: 'confirmOnCreate',
  CONFIRMATION_COMMENT: 'confirmationComment',
  POST_STOCK_ON_CREATE: 'postStockOnCreate',
  STOCK_STORAGE_NAME: 'stockStorageName',
  RECORD_PAYMENT_ON_CREATE: 'recordPaymentOnCreate',
  PAYMENT_DATE: 'paymentDate',
  PAYMENT_AMOUNT: 'paymentAmount',
  PAYMENT_MODE: 'paymentMode',
  PAYMENT_REFERENCE: 'paymentReference',
  PAYMENT_REMARKS: 'paymentRemarks',
  CLOSE_WITH_ROUND_OFF: 'closeWithRoundOff'
}

function syncCreateTotals (pageState, actorName) {
  const rec = pageState.getRecord(null, RESOURCE_NAME) || {}
  const items = pageState.getChildRows(ITEMS_RESOURCE, RESOURCE_NAME) || []
  const totals = calculatePurchaseTotals({
    items,
    discountAmount: rec.DiscountAmount,
    extraChargesBreakup: rec.ExtraChargesBreakup,
    extraCharges: rec.ExtraCharges,
    taxInclusive: normalizeTaxInclusive(rec.TaxInclusive)
  })
  items.forEach((line, idx) => {
    const calc = totals.lines[idx]
    if (!calc) return
    if (num(line.TaxableAmount) !== calc.TaxableAmount) pageState.setChildren(ITEMS_RESOURCE, idx, 'TaxableAmount', calc.TaxableAmount, RESOURCE_NAME)
    if (num(line.TaxAmount) !== calc.TaxAmount) pageState.setChildren(ITEMS_RESOURCE, idx, 'TaxAmount', calc.TaxAmount, RESOURCE_NAME)
    if (num(line.LineTotal) !== calc.LineTotal) pageState.setChildren(ITEMS_RESOURCE, idx, 'LineTotal', calc.LineTotal, RESOURCE_NAME)
  })
  const setIfChanged = (k, v) => { if (rec[k] !== v) pageState.setRecord(k, v, RESOURCE_NAME) }
  setIfChanged('SubtotalAmount', totals.SubtotalAmount)
  setIfChanged('TotalTaxableAmount', totals.TotalTaxableAmount)
  setIfChanged('TaxAmount', totals.TaxAmount)
  setIfChanged('TaxDetails', totals.TaxDetails)
  setIfChanged('ExtraCharges', totals.ExtraCharges)
  syncCreateSecondaryNodes(pageState, actorName)
}

function syncCreateSecondaryNodes (pageState, actorName) {
  const rec = pageState.getRecord(null, RESOURCE_NAME) || {}
  const isEdit = Boolean(text(rec.Code))
  if (isEdit) return

  const confirmOnCreate = Boolean(pageState.getControls(PURCHASE_CONTROLS.CONFIRM_ON_CREATE, false, RESOURCE_NAME))
  const comment = text(pageState.getControls(PURCHASE_CONTROLS.CONFIRMATION_COMMENT, '', RESOURCE_NAME))
  const { allowed } = useResourceConfig(RESOURCE_NAME)
  const postStock = confirmOnCreate && Boolean(text(rec.WarehouseCode)) &&
    Boolean(pageState.getControls(PURCHASE_CONTROLS.POST_STOCK_ON_CREATE, false, RESOURCE_NAME)) &&
    allowed('PostStock', RESOURCE_NAME) && allowed('create', 'StockMovements')
  const storageName = text(pageState.getControls(PURCHASE_CONTROLS.STOCK_STORAGE_NAME, DEFAULT_STORAGE, RESOURCE_NAME)) || DEFAULT_STORAGE
  const recordPayment = confirmOnCreate &&
    Boolean(pageState.getControls(PURCHASE_CONTROLS.RECORD_PAYMENT_ON_CREATE, false, RESOURCE_NAME)) &&
    allowed('RecordPayment', RESOURCE_NAME) && allowed('create', PAYMENTS_RESOURCE)

  const items = pageState.getChildRows(ITEMS_RESOURCE, RESOURCE_NAME) || []
  const activeItems = items.filter((r) => text(r.Status || 'Active') !== 'Inactive' && text(r.SKU) && num(r.Quantity) > 0)

  let paymentStatus = PAYMENT_STATUS.UNPAID
  let roundOffAmount = 0

  const secondaryNodes = []

  if (postStock && activeItems.length) {
    items.forEach((line, idx) => {
      if (text(line.Status || 'Active') !== 'Inactive' && text(line.SKU) && num(line.Quantity) > 0) {
        pageState.setChildren(ITEMS_RESOURCE, idx, 'StockedQuantity', num(line.Quantity), RESOURCE_NAME)
        pageState.setChildren(ITEMS_RESOURCE, idx, 'Progress', PURCHASE_ITEM_PROGRESS.STOCKED, RESOURCE_NAME)
      }
    })
    const movementRows = activeItems.map((line, idx) => stockMovementRow({
      warehouseCode: rec.WarehouseCode,
      storageName,
      sku: line.SKU,
      qty: num(line.Quantity),
      direction: INTO_WAREHOUSE,
      referenceType: STOCK_REFERENCE.PURCHASE,
      referenceCode: batchRef(`${RESOURCE_NAME}.latest.code`),
      referenceItemCode: batchRef(`${ITEMS_RESOURCE}.records.${idx}.Code`),
      movementDate: rec.Date || today()
    }))
    secondaryNodes.push(...buildStockMovementNodes(movementRows))
  } else {
    items.forEach((line, idx) => {
      if (num(line.StockedQuantity) !== 0) pageState.setChildren(ITEMS_RESOURCE, idx, 'StockedQuantity', 0, RESOURCE_NAME)
      if (line.Progress !== PURCHASE_ITEM_PROGRESS.PENDING) pageState.setChildren(ITEMS_RESOURCE, idx, 'Progress', PURCHASE_ITEM_PROGRESS.PENDING, RESOURCE_NAME)
    })
  }

  if (recordPayment) {
    const payAmount = num(pageState.getControls(PURCHASE_CONTROLS.PAYMENT_AMOUNT, 0, RESOURCE_NAME))
    const closeWithRoundOff = Boolean(pageState.getControls(PURCHASE_CONTROLS.CLOSE_WITH_ROUND_OFF, false, RESOURCE_NAME))
    const evalResult = evaluatePurchasePayment({
      totalAmount: purchaseTotalOf(rec),
      priorPaid: 0,
      amount: payAmount,
      closeWithRoundOff,
      currencyCode: rec.Currency
    })
    roundOffAmount = evalResult.roundOffAmount
    paymentStatus = evalResult.paymentStatus
    if (payAmount > 0) {
      secondaryNodes.push({
        resource: PAYMENTS_RESOURCE,
        record: {
          ...resourceRow(PAYMENTS_RESOURCE),
          PurchaseCode: batchRef(`${RESOURCE_NAME}.latest.code`),
          Date: text(pageState.getControls(PURCHASE_CONTROLS.PAYMENT_DATE, '', RESOURCE_NAME)) || rec.Date || today(),
          Amount: payAmount,
          Mode: text(pageState.getControls(PURCHASE_CONTROLS.PAYMENT_MODE, 'Cash', RESOURCE_NAME)) || 'Cash',
          Reference: text(pageState.getControls(PURCHASE_CONTROLS.PAYMENT_REFERENCE, '', RESOURCE_NAME)),
          Remarks: text(pageState.getControls(PURCHASE_CONTROLS.PAYMENT_REMARKS, '', RESOURCE_NAME)),
          Username: actorName || rec.Username || '',
          Status: 'Active'
        },
        permissions: { create: 'You are not allowed to record purchase payments.' }
      })
    }
  }

  const stockStatus = deriveStockStatus(activeItems.map(item => ({ ...item, StockedQuantity: postStock ? item.Quantity : 0 })))
  const nextProgress = confirmOnCreate
    ? deriveParentProgress({ currentProgress: PURCHASE_PROGRESS.CONFIRMED, stockStatus, paymentStatus })
    : PURCHASE_PROGRESS.DRAFT

  const setIfChanged = (k, v) => { if (rec[k] !== v) pageState.setRecord(k, v, RESOURCE_NAME) }
  setIfChanged('RoundOffAmount', roundOffAmount)
  setIfChanged('Progress', nextProgress)

  if (confirmOnCreate) {
    const confirmedStamp = buildProgressStamp('Confirmed', actorName, comment)
    Object.entries(confirmedStamp).forEach(([k, v]) => setIfChanged(k, v))
    if (!comment) setIfChanged('ProgressConfirmedComment', '')
    if (nextProgress === PURCHASE_PROGRESS.COMPLETED) {
      const completedStamp = buildProgressStamp('Completed', actorName)
      Object.entries(completedStamp).forEach(([k, v]) => setIfChanged(k, v))
    } else {
      setIfChanged('ProgressCompletedAt', '')
      setIfChanged('ProgressCompletedBy', '')
    }
  } else {
    setIfChanged('ProgressConfirmedAt', '')
    setIfChanged('ProgressConfirmedBy', '')
    setIfChanged('ProgressConfirmedComment', '')
    setIfChanged('ProgressCompletedAt', '')
    setIfChanged('ProgressCompletedBy', '')
  }

  pageState.removeNode('StockMovements')
  pageState.removeNode(PAYMENTS_RESOURCE)
  if (secondaryNodes.length) pageState.applyNodes(secondaryNodes)
}

export function buildPurchaseInitNodes ({
  purchase = null, actorName = '', source, confirmOnCreate = false, postStockOnCreate = false
} = {}) {
  const isEdit = Boolean(purchase?.Code)
  const existingItems = isEdit && source
    ? source.itemsOf(purchase.Code).map(({ UOM, ...item }) => ({ ...item, _action: 'update' }))
    : []
  const { TotalAmount, PaidAmount, StockStatus, PaymentStatus, ...baseRecord } = isEdit
    ? { ...purchase }
    : {
        ...resourceRow(RESOURCE_NAME),
        Date: today(),
        Username: actorName,
        TaxInclusive: 'FALSE',
        Progress: PURCHASE_PROGRESS.DRAFT
      }

  const controls = [
    { header: PURCHASE_CONTROLS.CONFIRM_ON_CREATE, value: isEdit ? false : Boolean(confirmOnCreate) },
    { header: PURCHASE_CONTROLS.CONFIRMATION_COMMENT, value: '' },
    { header: PURCHASE_CONTROLS.POST_STOCK_ON_CREATE, value: !isEdit && Boolean(postStockOnCreate) },
    { header: PURCHASE_CONTROLS.STOCK_STORAGE_NAME, value: DEFAULT_STORAGE },
    { header: PURCHASE_CONTROLS.RECORD_PAYMENT_ON_CREATE, value: false },
    { header: PURCHASE_CONTROLS.PAYMENT_DATE, value: today() },
    { header: PURCHASE_CONTROLS.PAYMENT_AMOUNT, value: 0 },
    { header: PURCHASE_CONTROLS.PAYMENT_MODE, value: 'Cash' },
    { header: PURCHASE_CONTROLS.PAYMENT_REFERENCE, value: '' },
    { header: PURCHASE_CONTROLS.PAYMENT_REMARKS, value: '' },
    { header: PURCHASE_CONTROLS.CLOSE_WITH_ROUND_OFF, value: false }
  ]

  const derive = [
    {
      on: { resource: RESOURCE_NAME, children: ITEMS_RESOURCE },
      handler: (_v, ps) => syncCreateTotals(ps, actorName)
    },
    { on: { resource: RESOURCE_NAME, record: 'DiscountAmount' }, handler: (_v, ps) => syncCreateTotals(ps, actorName) },
    { on: { resource: RESOURCE_NAME, record: 'ExtraChargesBreakup' }, handler: (_v, ps) => syncCreateTotals(ps, actorName) },
    { on: { resource: RESOURCE_NAME, record: 'TaxInclusive' }, handler: (_v, ps) => syncCreateTotals(ps, actorName) },
    {
      on: { resource: RESOURCE_NAME, record: 'SupplierCode' },
      handler: (val, ps) => {
        if (text(val)) ps.setRecord('SupplierName', '', RESOURCE_NAME)
      }
    },
    { on: { resource: RESOURCE_NAME, control: PURCHASE_CONTROLS.CONFIRM_ON_CREATE }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, control: PURCHASE_CONTROLS.CONFIRMATION_COMMENT }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, control: PURCHASE_CONTROLS.POST_STOCK_ON_CREATE }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, control: PURCHASE_CONTROLS.STOCK_STORAGE_NAME }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, control: PURCHASE_CONTROLS.RECORD_PAYMENT_ON_CREATE }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, control: PURCHASE_CONTROLS.PAYMENT_DATE }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, control: PURCHASE_CONTROLS.PAYMENT_AMOUNT }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, control: PURCHASE_CONTROLS.PAYMENT_MODE }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, control: PURCHASE_CONTROLS.PAYMENT_REFERENCE }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, control: PURCHASE_CONTROLS.PAYMENT_REMARKS }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, control: PURCHASE_CONTROLS.CLOSE_WITH_ROUND_OFF }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, record: 'WarehouseCode' }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) },
    { on: { resource: RESOURCE_NAME, record: 'Currency' }, handler: (_v, ps) => syncCreateSecondaryNodes(ps, actorName) }
  ]

  return [{
    resource: RESOURCE_NAME,
    ...(isEdit ? { code: purchase.Code } : {}),
    record: baseRecord,
    children: [{ resource: ITEMS_RESOURCE, records: existingItems }],
    controls,
    derive,
    permissions: isEdit
      ? { update: 'You are not allowed to update this purchase.' }
      : { create: 'You are not allowed to create purchases.' },
    successMsg: isEdit ? 'Purchase updated.' : 'Purchase saved.'
  }]
}

export function validatePurchaseStep (step, pageState) {
  const rec = pageState.getRecord(null, RESOURCE_NAME) || {}
  const items = (pageState.getChildRows(ITEMS_RESOURCE, RESOURCE_NAME) || [])
    .filter((r) => text(r.Status || 'Active') !== 'Inactive')

  if (step === 1) {
    if (!text(rec.Date)) return { valid: false, message: 'Purchase date is required.' }
    if (!text(rec.SupplierCode) && !text(rec.SupplierName)) {
      return { valid: false, message: 'Select a supplier or enter a walk-in supplier name.' }
    }
    return { valid: true }
  }

  if (step === 2) {
    if (!items.length) return { valid: false, message: 'Add at least one purchase item.' }
    for (const line of items) {
      if (!text(line.SKU)) return { valid: false, message: 'Every item must have an SKU.' }
      if (num(line.Quantity) <= 0) return { valid: false, message: 'Item quantity must be greater than zero.' }
      if (num(line.Rate) < 0) return { valid: false, message: 'Item rate cannot be negative.' }
    }
    return { valid: true }
  }

  if (step === 3) {
    const confirmOnCreate = Boolean(pageState.getControls(PURCHASE_CONTROLS.CONFIRM_ON_CREATE, false, RESOURCE_NAME))
    if (!confirmOnCreate) return { valid: true }

    const isWalkIn = !text(rec.SupplierCode)
    const recordPayment = Boolean(pageState.getControls(PURCHASE_CONTROLS.RECORD_PAYMENT_ON_CREATE, false, RESOURCE_NAME))
    const payAmount = num(pageState.getControls(PURCHASE_CONTROLS.PAYMENT_AMOUNT, 0, RESOURCE_NAME))
    const closeWithRoundOff = Boolean(pageState.getControls(PURCHASE_CONTROLS.CLOSE_WITH_ROUND_OFF, false, RESOURCE_NAME))

    const { allowed } = useResourceConfig(RESOURCE_NAME)
    const canPay = allowed('RecordPayment', RESOURCE_NAME) && allowed('create', PAYMENTS_RESOURCE)
    if (isWalkIn && !canPay) return { valid: false, message: WALK_IN_PAYMENT_PERMISSION_MESSAGE }
    if (recordPayment && !canPay) return { valid: false, message: 'You need RecordPayment access to record a purchase payment.' }
    const postStock = text(rec.WarehouseCode) && pageState.getControls(PURCHASE_CONTROLS.POST_STOCK_ON_CREATE, false, RESOURCE_NAME)
    if (postStock && !(allowed('PostStock', RESOURCE_NAME) && allowed('create', 'StockMovements'))) {
      return { valid: false, message: 'You need PostStock access to post purchase stock.' }
    }
    if (isWalkIn && !recordPayment) {
      return { valid: false, message: 'Walk-in purchases cannot be confirmed without full payment.' }
    }

    if (recordPayment) {
      if (payAmount <= 0) return { valid: false, message: 'Payment amount must be greater than zero.' }
      if (!text(pageState.getControls(PURCHASE_CONTROLS.PAYMENT_DATE, '', RESOURCE_NAME))) {
        return { valid: false, message: 'Payment date is required.' }
      }
      if (!text(pageState.getControls(PURCHASE_CONTROLS.PAYMENT_MODE, '', RESOURCE_NAME))) {
        return { valid: false, message: 'Payment mode is required.' }
      }
      const evalResult = evaluatePurchasePayment({
        totalAmount: purchaseTotalOf(rec),
        priorPaid: 0,
        amount: payAmount,
        closeWithRoundOff,
        currencyCode: rec.Currency
      })
      if (evalResult.error || evalResult.isOverTolerance) {
        return { valid: false, message: evalResult.error || 'Payment exceeds allowed round-off tolerance.' }
      }
      if (isWalkIn && evalResult.paymentStatus !== PAYMENT_STATUS.PAID) {
        return { valid: false, message: 'Walk-in purchases cannot be confirmed without full payment.' }
      }
    }
    return { valid: true }
  }

  return { valid: true }
}

export function validatePurchaseSubmit (pageState) {
  const isEdit = Boolean(text((pageState.getRecord(null, RESOURCE_NAME) || {}).Code))
  const steps = isEdit ? [1, 2] : [1, 2, 3]
  for (const step of steps) {
    const res = validatePurchaseStep(step, pageState)
    if (!res.valid) return res
  }
  return { valid: true }
}

export function buildPurchaseConfirmNodes (purchase, { actorName = '', comment = '', source } = {}) {
  if (!canConfirmPurchase(purchase)) return invalid('This purchase cannot be confirmed.')
  const paymentStatus = paymentStatusOf(purchase, source?.paymentsOf(purchase.Code))
  if (!text(purchase.SupplierCode) && paymentStatus !== PAYMENT_STATUS.PAID) {
    return invalid('Walk-in purchases cannot be confirmed without full payment.')
  }
  const nextProgress = deriveParentProgress({
    currentProgress: PURCHASE_PROGRESS.CONFIRMED,
    stockStatus: source?.stockStatusOf(purchase.Code),
    paymentStatus
  })
  const fields = {
    Progress: nextProgress,
    ...buildProgressStamp('Confirmed', actorName, comment),
    ...(nextProgress === PURCHASE_PROGRESS.COMPLETED ? buildProgressStamp('Completed', actorName) : {})
  }
  return [{
    resource: RESOURCE_NAME,
    code: purchase.Code,
    record: fields,
    permissions: { Confirm: 'You are not allowed to confirm purchases.' },
    successMsg: 'Purchase confirmed.'
  }]
}

export function buildPurchaseCancelNodes (purchase, { actorName = '', comment = '', source } = {}) {
  if (!canCancelPurchase(purchase)) return invalid('Only draft purchases can be cancelled.')
  if (!text(comment)) return invalid('Cancellation comment is required.')
  const activeItems = (source ? source.itemsOf(purchase.Code) : [])
    .filter((r) => text(r.Progress) !== PURCHASE_ITEM_PROGRESS.CANCELLED)

  const nodes = [{
    resource: RESOURCE_NAME,
    code: purchase.Code,
    record: {
      Progress: PURCHASE_PROGRESS.CANCELLED,
      ...buildProgressStamp('Cancelled', actorName, comment)
    },
    permissions: { Cancel: 'You are not allowed to cancel purchases.' },
    successMsg: 'Purchase cancelled.'
  }]

  if (activeItems.length) {
    nodes.push({
      resource: ITEMS_RESOURCE,
      many: true,
      records: activeItems.map((item) => ({ Code: item.Code, Progress: PURCHASE_ITEM_PROGRESS.CANCELLED })),
      permissions: { update: 'You are not allowed to update purchase items.' }
    })
  }
  return nodes
}

export function buildPostStockInitNodes (purchase, { source } = {}) {
  const items = source ? source.itemsOf(purchase?.Code) : []
  const pendingEntries = items
    .filter((item) => num(item.Quantity) - num(item.StockedQuantity) > 0)
    .map((item) => ({
      Code: item.Code,
      SKU: item.SKU,
      Quantity: num(item.Quantity),
      StockedQuantity: num(item.StockedQuantity),
      Remaining: Math.max(0, num(item.Quantity) - num(item.StockedQuantity)),
      QtyToPost: Math.max(0, num(item.Quantity) - num(item.StockedQuantity)),
      StorageName: DEFAULT_STORAGE
    }))

  return [{
    resource: RESOURCE_NAME,
    code: purchase?.Code || '',
    record: { WarehouseCode: purchase?.WarehouseCode || '' },
    controls: [
      { header: 'postStockEntries', value: pendingEntries }
    ],
    permissions: { PostStock: 'You are not allowed to post purchase stock.' }
  }]
}

export function buildPostStockNodes (purchase, { warehouseCode = '', entries = [], actorName = '', source } = {}) {
  const allItems = source?.itemsOf(purchase?.Code) || []
  if (!canPostStock(purchase, deriveStockStatus(allItems))) return invalid('Stock cannot be posted for this purchase.')
  const targetWarehouse = text(warehouseCode) || text(purchase.WarehouseCode)
  if (!targetWarehouse) return invalid('Warehouse is required to post stock.')

  const itemByCode = new Map(allItems.map((i) => [i.Code, i]))
  const activeEntries = (Array.isArray(entries) ? entries : []).filter((e) => num(e.QtyToPost) > 0)
  if (!activeEntries.length) return invalid('Enter a quantity to post for at least one item.')

  const movementRows = []
  const itemUpdates = []
  const simulatedItems = allItems.map((i) => ({ ...i }))
  const simByCode = new Map(simulatedItems.map((i) => [i.Code, i]))

  for (const entry of activeEntries) {
    const item = itemByCode.get(entry.Code)
    if (!item || item.Progress === PURCHASE_ITEM_PROGRESS.CANCELLED) return invalid('A stock item is no longer available.')
    const qty = num(entry.QtyToPost)
    const remaining = Math.max(0, num(item.Quantity) - num(item.StockedQuantity))
    if (qty > remaining) return invalid(`Cannot post ${qty} for ${item.SKU}; only ${remaining} remaining.`)

    const nextStocked = num(item.StockedQuantity) + qty
    const nextItemProgress = deriveItemStockProgress(item.Quantity, nextStocked)
    itemUpdates.push({
      Code: item.Code,
      StockedQuantity: nextStocked,
      Progress: nextItemProgress
    })
    const sim = simByCode.get(item.Code)
    if (sim) {
      sim.StockedQuantity = nextStocked
      sim.Progress = nextItemProgress
    }
    movementRows.push(stockMovementRow({
      warehouseCode: targetWarehouse,
      storageName: text(entry.StorageName) || DEFAULT_STORAGE,
      sku: item.SKU,
      qty,
      direction: INTO_WAREHOUSE,
      referenceType: STOCK_REFERENCE.PURCHASE,
      referenceCode: purchase.Code,
      referenceItemCode: item.Code,
      movementDate: today()
    }))
  }

  const nextStockStatus = deriveStockStatus(simulatedItems)
  const nextProgress = deriveParentProgress({
    currentProgress: purchase.Progress,
    stockStatus: nextStockStatus,
    paymentStatus: paymentStatusOf(purchase, source?.paymentsOf(purchase.Code))
  })

  const parentFields = {
    Progress: nextProgress,
    ...(text(purchase.WarehouseCode) ? {} : { WarehouseCode: targetWarehouse }),
    ...(nextProgress === PURCHASE_PROGRESS.COMPLETED && purchase.Progress !== PURCHASE_PROGRESS.COMPLETED
      ? buildProgressStamp('Completed', actorName)
      : {})
  }

  return [
    ...buildStockMovementNodes(movementRows),
    {
      resource: ITEMS_RESOURCE,
      many: true,
      records: itemUpdates,
      permissions: { update: 'You are not allowed to update purchase items.' }
    },
    {
      resource: RESOURCE_NAME,
      code: purchase.Code,
      record: parentFields,
      permissions: { PostStock: 'You are not allowed to post purchase stock.' },
      successMsg: 'Purchase stock posted.'
    }
  ]
}

export function buildRecordPaymentInitNodes (purchase, { actorName = '', source } = {}) {
  const remaining = balanceDueOf(purchase, source?.paymentsOf(purchase?.Code))
  return [{
    resource: PAYMENTS_RESOURCE,
    record: {
      ...resourceRow(PAYMENTS_RESOURCE),
      PurchaseCode: purchase?.Code || '',
      Date: today(),
      Amount: remaining,
      Mode: 'Cash',
      Reference: '',
      Remarks: '',
      Username: actorName,
      Status: 'Active'
    },
    controls: [
      { header: PURCHASE_CONTROLS.CLOSE_WITH_ROUND_OFF, value: false }
    ],
    permissions: { create: 'You are not allowed to record purchase payments.' }
  }]
}

export function buildRecordPaymentNodes (purchase, {
  date = '', amount = 0, mode = 'Cash', reference = '', remarks = '',
  closeWithRoundOff = false, actorName = '', source
} = {}) {
  const payments = source?.paymentsOf(purchase?.Code)
  if (!canRecordPayment(purchase, paymentStatusOf(purchase, payments))) return invalid('Payment cannot be recorded for this purchase.')
  const payAmount = num(amount)
  if (payAmount <= 0) return invalid('Payment amount must be greater than zero.')

  const evalResult = evaluatePurchasePayment({
    totalAmount: purchaseTotalOf(purchase),
    priorPaid: paidAmountOf(payments),
    amount: payAmount,
    closeWithRoundOff: Boolean(closeWithRoundOff),
    currencyCode: purchase.Currency
  })
  if (evalResult.error || evalResult.isOverTolerance) {
    return invalid(evalResult.error || 'Payment exceeds allowed round-off tolerance.')
  }

  const nextProgress = deriveParentProgress({
    currentProgress: purchase.Progress,
    stockStatus: source?.stockStatusOf(purchase.Code),
    paymentStatus: evalResult.paymentStatus
  })

  const parentFields = {
    RoundOffAmount: evalResult.roundOffAmount,
    Progress: nextProgress,
    ...(nextProgress === PURCHASE_PROGRESS.COMPLETED && purchase.Progress !== PURCHASE_PROGRESS.COMPLETED
      ? buildProgressStamp('Completed', actorName)
      : {})
  }

  return [
    {
      resource: PAYMENTS_RESOURCE,
      record: {
        ...resourceRow(PAYMENTS_RESOURCE),
        PurchaseCode: purchase.Code,
        Date: text(date) || today(),
        Amount: payAmount,
        Mode: text(mode) || 'Cash',
        Reference: text(reference),
        Remarks: text(remarks),
        Username: actorName,
        Status: 'Active'
      },
      permissions: { create: 'You are not allowed to record purchase payments.' }
    },
    {
      resource: RESOURCE_NAME,
      code: purchase.Code,
      record: parentFields,
      permissions: { RecordPayment: 'You are not allowed to record purchase payments.' },
      successMsg: 'Purchase payment recorded.'
    }
  ]
}

export function buildVoidPaymentNodes (purchase, payment, { source } = {}) {
  if (!purchase?.Code || !canForceCancelPurchase(purchase) || !payment?.Code) {
    return invalid('This purchase payment cannot be cancelled.')
  }
  const allPayments = source ? source.paymentsOf(purchase.Code) : []
  if (!allPayments.some(row => row.Code === payment.Code && text(row.Status || 'Active') === 'Active')) {
    return invalid('This payment is no longer active.')
  }
  const remainingPayments = allPayments.filter((p) => p.Code !== payment.Code)
  const paymentStatus = paymentStatusOf({ ...purchase, RoundOffAmount: 0 }, remainingPayments)

  const nextProgress = deriveParentProgress({
    currentProgress: purchase.Progress,
    stockStatus: source?.stockStatusOf(purchase.Code),
    paymentStatus
  })

  const parentFields = {
    RoundOffAmount: 0,
    Progress: nextProgress,
    ...(purchase.Progress === PURCHASE_PROGRESS.COMPLETED && nextProgress === PURCHASE_PROGRESS.CONFIRMED
      ? { ProgressCompletedAt: '', ProgressCompletedBy: '' }
      : {})
  }

  return [
    {
      resource: PAYMENTS_RESOURCE,
      code: payment.Code,
      record: { Status: 'Inactive' },
      permissions: { Void: 'You are not allowed to cancel purchase payments.' }
    },
    {
      resource: RESOURCE_NAME,
      code: purchase.Code,
      record: parentFields,
      permissions: { RecordPayment: 'You are not allowed to manage purchase payments.' },
      successMsg: 'Payment cancelled.'
    }
  ]
}

export function buildForceCancelInitNodes (purchase) {
  return [{
    resource: RESOURCE_NAME,
    code: purchase?.Code || '',
    controls: [
      { header: 'confirmForceCancel', value: false },
      { header: 'cancellationComment', value: '' }
    ],
    permissions: { ForceCancel: 'You are not allowed to force cancel purchases.' }
  }]
}

export function buildForceCancelNodes (purchase, { actorName = '', comment = '', source } = {}) {
  if (!canForceCancelPurchase(purchase)) return invalid('This purchase cannot be force cancelled.')
  if (!text(comment)) return invalid('Cancellation comment is required.')

  const movements = (source ? source.stockMovementsOf(purchase.Code) : [])
    .filter((m) => m.ReferenceType === STOCK_REFERENCE.PURCHASE && m.ReferenceCode === purchase.Code && num(m.QtyChange) > 0)
  const payments = source ? source.paymentsOf(purchase.Code) : []
  const items = source ? source.itemsOf(purchase.Code) : []

  const reversalRows = movements.map((m) => stockMovementRow({
    warehouseCode: m.WarehouseCode,
    storageName: m.StorageName || DEFAULT_STORAGE,
    sku: m.SKU,
    qty: num(m.QtyChange),
    direction: OUT_OF_WAREHOUSE,
    referenceType: STOCK_REFERENCE.PURCHASE_CANCEL,
    referenceCode: purchase.Code,
    referenceItemCode: m.ReferenceItemCode || '',
    movementDate: today()
  }))

  const nodes = [...buildStockMovementNodes(reversalRows)]

  if (payments.length) {
    nodes.push({
      resource: PAYMENTS_RESOURCE,
      many: true,
      records: payments.map((p) => ({ Code: p.Code, Status: 'Inactive' })),
      permissions: { Void: 'You are not allowed to cancel purchase payments.' }
    })
  }

  if (items.length) {
    nodes.push({
      resource: ITEMS_RESOURCE,
      many: true,
      records: items.map((i) => ({ Code: i.Code, Progress: PURCHASE_ITEM_PROGRESS.CANCELLED })),
      permissions: { update: 'You are not allowed to update purchase items.' }
    })
  }

  nodes.push({
    resource: RESOURCE_NAME,
    code: purchase.Code,
    record: {
      Progress: PURCHASE_PROGRESS.CANCELLED,
      RoundOffAmount: 0,
      ...buildProgressStamp('Cancelled', actorName, comment)
    },
    permissions: { ForceCancel: 'You are not allowed to force cancel purchases.' },
    successMsg: 'Purchase force cancelled.'
  })

  return nodes
}
