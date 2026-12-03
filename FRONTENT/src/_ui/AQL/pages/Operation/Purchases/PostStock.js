import { mountPurchasePostStock } from 'src/_ui/AQL/composables/Operation/Purchases/usePurchasePostStockContext'

export default {
  persist: false,
  sections: ['PageHeader'],
  contents: ['PostStockPurchasePicker', 'PostStockWarehouseCard', 'PostStockItemList'],
  PropsPageHeader: { title: 'Post Purchase Stock', reload: false },
  PropsContent: ({ gutter }) => ({ gutter }),
  showFormActions: true,
  noReports: true,
  ready: mountPurchasePostStock
}
