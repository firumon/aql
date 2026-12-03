import { canPostStock } from 'src/_resource/Operation/Purchases/composables/usePurchaseProgress'
import { usePurchaseResource } from 'src/_resource/Operation/Purchases/composables/usePurchaseResource'

export default { show: (record) => canPostStock(record, usePurchaseResource().stockStatusOf(record?.Code)) }
