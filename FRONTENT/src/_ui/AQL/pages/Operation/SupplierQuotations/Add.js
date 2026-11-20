import { mountQuotationCapture } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

export default {
  persist: false,
  sections: ['PageHeader'],
  contents: ['QuotationHeaderFields', 'QuotedItemEntries', 'QuotationFinancials', 'RequirementAnswer', 'QuotationReview'],
  PropsPageHeader: { title: 'Capture Supplier Quotation', reload: false },
  PropsContent: ({ gutter }) => ({ gutter }),
  PropsQuotationHeaderFields: { step: 1 },
  PropsQuotedItemEntries: { step: 2 },
  PropsQuotationFinancials: { step: 2 },
  PropsRequirementAnswer: { step: 'requirement' },
  PropsQuotationReview: { step: 'review' },
  ready: context => mountQuotationCapture(context)
}
