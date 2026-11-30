import { mountQuotationCapture } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationCaptureContext'

export default {
  persist: false,
  sections: ['PageHeader'],
  contents: [
    'QuotationHeaderFields', 'QuotedItemEntries', 'QuotationFinancials', 'QuotationFulfillmentIndicators',
    'QuotationAmountSummary', 'RequirementAnswer', 'QuotationReview', 'QuotationVerification'
  ],
  PropsPageHeader: { title: 'Capture Supplier Quotation', reload: false },
  PropsContent: ({ gutter }) => ({ gutter }),
  PropsQuotationHeaderFields: { step: 1 },
  PropsQuotedItemEntries: { step: 2 },
  PropsQuotationFinancials: { step: 2 },
  PropsQuotationFulfillmentIndicators: { step: 2 },
  PropsQuotationAmountSummary: { step: 2 },
  PropsRequirementAnswer: { step: 'requirement' },
  PropsQuotationReview: { step: 'review' },
  PropsQuotationVerification: { step: 'review' },
  ready: context => mountQuotationCapture(context)
}
