import { purchaseOrderFormActions } from 'src/_ui/AQL/composables/Operation/PurchaseOrders/usePurchaseOrderFormContext'

export default (_, { pageState }) => purchaseOrderFormActions(pageState, true)
