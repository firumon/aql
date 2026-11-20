import { quotationCaptureActions } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

export default (_, { pageState }) => quotationCaptureActions(pageState, true)
