export default {
  sections: ['PageHeader', 'OrderHeader', 'OrderItems', 'OrderTotals', 'OrderRequirements', 'InternalNotes', 'Workflow'],
  contents: [],
  PropsPageHeader: { title: 'Purchase Order', reload: false },
  PropsSection: ({ gutter }) => ({ gutter }),
  PropsOrderHeader: { title: 'Order Details' },
  PropsOrderItems: { title: 'Order Items' },
  PropsOrderTotals: { title: 'Order Totals' },
  PropsOrderRequirements: { title: 'Agreed Terms' },
  PropsInternalNotes: { title: 'Internal Notes' },
  PropsWorkflow: { title: 'Workflow Timeline' }
}
