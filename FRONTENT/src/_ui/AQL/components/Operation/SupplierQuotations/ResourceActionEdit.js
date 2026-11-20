import { isEditable } from 'src/_resource/Operation/SupplierQuotations/composables/useSupplierQuotationProgress'

export default {
  show: (record) => isEditable(record),
  label: 'Revise Quotation'
}
