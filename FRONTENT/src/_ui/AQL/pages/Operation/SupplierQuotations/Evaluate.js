import { mountQuotationEvaluation } from 'src/_ui/AQL/composables/Operation/SupplierQuotations/useQuotationEvaluationContext'

export default {
  persist: false,
  sections: ['PageHeader'],
  contents: [
    'RFQQuotationsSummary', 'ExchangeRates', 'RequirementCriteria', 'RankedQuotations',
    'RequirementComparison', 'QuotedItemComparison', 'SelectedQuotationsReview'
  ],
  PropsPageHeader: { title: 'Supplier Quotation Evaluation', reload: false },
  PropsContent: ({ gutter }) => ({ gutter }),
  PropsRFQQuotationsSummary: { step: 1, summary: true },
  PropsExchangeRates: { step: 2 },
  PropsRequirementCriteria: { step: 2 },
  PropsRankedQuotations: { step: 2 },
  PropsRequirementComparison: { step: 2 },
  PropsQuotedItemComparison: { step: 3 },
  PropsSelectedQuotationsReview: { step: 4 },
  showFormActions: true,
  ready: mountQuotationEvaluation
}
