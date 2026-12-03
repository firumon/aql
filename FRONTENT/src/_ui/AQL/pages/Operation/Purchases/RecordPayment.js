import { mountPurchaseRecordPayment } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseRecordPaymentContext'

export default {
  persist: false,
  sections: ['PageHeader'],
  contents: ['RecordPaymentPurchasePicker', 'RecordPaymentSummaryCard', 'RecordPaymentForm'],
  PropsPageHeader: { title: 'Manage Purchase Payments', reload: false },
  PropsContent: ({ gutter }) => ({ gutter }),
  showFormActions: true,
  noReports: true,
  ready: mountPurchaseRecordPayment
}
