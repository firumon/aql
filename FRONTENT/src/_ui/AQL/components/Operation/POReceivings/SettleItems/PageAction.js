import { receivingSettlementActions } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingSettleContext'

export default (_, { pageState }) => receivingSettlementActions(pageState)
