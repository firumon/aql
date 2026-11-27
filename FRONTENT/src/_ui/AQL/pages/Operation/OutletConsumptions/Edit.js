import { mountConsumptionEdit } from 'src/_ui/AQL/composables/Operation/OutletConsumptions/Edit/useConsumptionEditContext'

export default {
  sections: ['PageHeader'],
  contents: ['HeaderCard', 'LockCard', 'ItemsList', 'AddItemPicker', 'StockImpact', 'EditComment'],
  persist: false,

  PropsPageHeader: { title: 'Edit Outlet Consumption', reload: false },
  PropsHeaderCard: { title: 'Consumption Details' },
  PropsLockCard: { title: 'Edit Locked' },
  PropsItemsList: { title: 'Consumed Items' },
  PropsAddItemPicker: { title: 'Add Items' },
  PropsStockImpact: { title: 'Stock Impact' },
  PropsEditComment: { title: 'Reason for Edit' },

  ready: mountConsumptionEdit
}
