export default {
  sections: ['PageHeader', 'QuotationHeader', 'QuotationFulfillment', 'QuotedItems', 'RequirementFulfillment', 'Workflow'],
  contents: [],
  PropsPageHeader: { title: 'Supplier Quotation', reload: false },
  PropsSection: ({ gutter }) => ({ gutter }),
  PropsQuotationHeader: { title: 'Quotation Details' },
  PropsQuotationFulfillment: { title: 'Fulfillment Summary' },
  PropsQuotedItems: { title: 'Quoted Items & Totals' },
  PropsRequirementFulfillment: { title: 'Requirement Coverage' },
  PropsWorkflow: { title: 'Workflow Timeline' }
}
