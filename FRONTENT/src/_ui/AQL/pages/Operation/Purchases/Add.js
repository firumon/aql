import {
  mountPurchaseForm, purchaseAddWizard
} from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

export default {
  ...purchaseAddWizard,
  sections: ['PageHeader'],
  PropsPageHeader: { title: 'Create Purchase', reload: false },
  ready: (context) => mountPurchaseForm(context, false)
}
