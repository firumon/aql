import {
  mountPurchaseForm, purchaseEditWizard
} from 'src/_ui/AQL/composables/Operation/Purchases/usePurchaseFormContext'

export default {
  ...purchaseEditWizard,
  sections: ['PageHeader', 'EditLockBanner'],
  PropsPageHeader: { title: 'Edit Purchase', reload: false },
  ready: (context) => mountPurchaseForm(context, true)
}
