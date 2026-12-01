export default {
  sections: ['PageHeader', 'ReceivingHeader', 'ReceivingItems', 'ReceivingSummary', 'Workflow'],
  contents: [],
  PropsPageHeader: { title: 'PO Receiving', reload: false },
  PropsSection: ({ gutter }) => ({ gutter }),
  PropsReceivingHeader: { title: 'Receiving Details' }
}
