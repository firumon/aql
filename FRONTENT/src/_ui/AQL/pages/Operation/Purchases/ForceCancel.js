import { mountPurchaseForceCancel } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseForceCancelContext'

export default {
  persist: false,
  sections: ['PageHeader'],
  contents: ['ForceCancelOverviewCard', 'ForceCancelPaymentsCard', 'ForceCancelStockCard', 'ForceCancelConfirmCard'],
  PropsPageHeader: { title: 'Force Cancel Purchase', reload: false },
  PropsContent: ({ gutter }) => ({ gutter }),
  showFormActions: true,
  noReports: true,
  ready: mountPurchaseForceCancel
}
