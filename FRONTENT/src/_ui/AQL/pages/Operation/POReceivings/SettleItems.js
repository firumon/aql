import { mountReceivingSettlement } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingSettleContext'

export default {
  persist: false,
  sections: ['PageHeader'],
  contents: ['SettleReceivingPicker', 'SettleItemList', 'SettleActionForm'],
  PropsPageHeader: { title: 'Settle Receiving Items', reload: false },
  PropsContent: ({ gutter }) => ({ gutter }),
  showFormActions: true,
  noReports: true,
  ready: mountReceivingSettlement
}
