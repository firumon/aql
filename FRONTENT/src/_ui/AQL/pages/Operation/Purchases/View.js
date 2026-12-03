export default {
  sections: ['PageHeader', 'PurchaseHeader', 'PurchaseItems', 'PurchaseTotals', 'PurchasePayments', 'Workflow'],
  contents: [],
  PropsPageHeader: { title: 'Purchase', reload: false },
  PropsSection: ({ gutter }) => ({ gutter }),
  PropsPurchaseHeader: { title: 'Purchase Details' }
}
