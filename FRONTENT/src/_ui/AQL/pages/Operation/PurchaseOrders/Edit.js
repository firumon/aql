import {
  mountPurchaseOrderForm, purchaseOrderWizard
} from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

export default {
  ...purchaseOrderWizard,
  sections: ['PageHeader', 'EditLockBanner'],
  PropsPageHeader: { title: 'Edit Purchase Order', reload: false },
  ready: context => mountPurchaseOrderForm(context, true)
}
