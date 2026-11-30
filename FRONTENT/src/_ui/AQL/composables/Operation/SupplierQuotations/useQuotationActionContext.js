import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import { actionFailureMessage } from 'src/composables/resources/additionalActionsPipeline'
import { usePageState } from 'src/composables/resources/pageState/usePageState'
import { useResourceConfig } from 'src/composables/resources/useResourceConfig'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { useSupplierResource } from 'src/_resource/Master/Suppliers/composables/useSupplierResource'
import {
  buildQuotationSelectNode, buildQuotationDeselectNode
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationPayload'
import { canQuotationAction } from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationProgress'
import {
  RESOURCE_NAME, useSupplierQuotationResource
} from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationResource'

const ACTIONS = {
  Select: {
    build: buildQuotationSelectNode, unavailable: 'This quotation can no longer be selected.',
    failure: 'Could not select this quotation.', success: 'Quotation selected.'
  },
  Deselect: {
    build: buildQuotationDeselectNode, unavailable: 'This quotation can no longer be deselected.',
    failure: 'Could not deselect this quotation.', success: 'Quotation deselected.'
  }
}

export function useQuotationActionContext (action) {
  const { allowed } = useResourceConfig(RESOURCE_NAME)
  const { getSupplierQuotation, quotationItemsOf } = useSupplierQuotationResource()
  const { skuLabelText } = useSkuResource()
  const { getSupplier } = useSupplierResource()
  const { _C } = useCurrencyResource()
  const { notify } = useQuasar()
  const pageState = usePageState({}, { persist: false })
  const { build, unavailable, failure, success } = ACTIONS[action]

  const quotationCode = ref('')
  const dialogOpen = ref(false)
  const error = ref('')
  const busy = ref(false)
  const quotation = computed(() => getSupplierQuotation(quotationCode.value))
  const summary = computed(() => {
    if (!quotation.value) return []
    const { SupplierCode, RFQCode, Currency, TotalAmount } = quotation.value
    return [
      { label: 'Supplier', value: getSupplier(SupplierCode)?.Name || SupplierCode },
      ...(RFQCode ? [{ label: 'RFQ', value: RFQCode }] : []),
      { label: 'Currency', value: Currency },
      { label: 'Total', value: _C(TotalAmount, true, Currency, Currency) }
    ]
  })
  const items = computed(() => quotationItemsOf(quotationCode.value).map(item => ({
    code: item.Code,
    name: skuLabelText(item.SKU),
    qty: [item.Quantity, item.UOM].filter(value => value != null && value !== '').join(' ')
  })))
  const show = record => canQuotationAction(record, action) && allowed(action, RESOURCE_NAME, record)
  const blocker = computed(() => show(quotation.value) ? '' : unavailable)
  const disableConfirm = computed(() => busy.value || Boolean(blocker.value))

  const openDialog = ({ record }) => {
    if (dialogOpen.value || busy.value || !record?.Code || !show(record)) return
    quotationCode.value = record.Code
    error.value = ''
    dialogOpen.value = true
  }

  const closeDialog = () => {
    if (busy.value) return
    dialogOpen.value = false
    pageState.reset()
  }

  const confirm = async () => {
    if (!dialogOpen.value || disableConfirm.value) return
    error.value = ''
    pageState.reset()
    const applied = pageState.applyNodes(build(quotation.value))
    if (!applied.valid) {
      error.value = applied.message || failure
      return
    }

    busy.value = true
    try {
      const result = await pageState.run({ notify: false })
      if (!result?.success) {
        const responseError = result?.response ? actionFailureMessage(result.response) : ''
        error.value = responseError || result?.errors?.[0]?.message || failure
        return
      }
      dialogOpen.value = false
      pageState.reset()
      notify({ type: 'positive', message: success, position: 'top' })
    } catch (err) {
      error.value = err?.message || failure
    } finally {
      busy.value = false
    }
  }

  return {
    show, quotationCode, dialogOpen, summary, items, blocker, error, busy, disableConfirm, openDialog, closeDialog, confirm
  }
}
