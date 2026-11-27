export default {
  sections: [
    'PageHeader',
    'ConsumptionHeader',
    'ConsumedItems',
    'EditHistory',
    'RestockDetails',
    'InvoiceDetails',
    'Returns',
    'RecentConsumptions'
  ],
  contents: [],

  permissions: {
    RestockDetails: ['OutletRestocks:read'],
    InvoiceDetails: ['OutletConsumptionInvoices:read'],
    Returns: ['OutletReturns:read']
  },

  PropsPageHeader: { title: 'Outlet Consumption' },
  PropsConsumptionHeader: { title: 'Consumption Details' },
  PropsConsumedItems: { title: 'Consumed Items' },
  PropsEditHistory: { title: 'Edit History' },
  PropsRestockDetails: { title: 'Restock' },
  PropsInvoiceDetails: { title: 'Invoice' },
  PropsReturns: { title: 'Returns' },
  PropsRecentConsumptions: { title: 'Recent Consumptions Here' }
}
