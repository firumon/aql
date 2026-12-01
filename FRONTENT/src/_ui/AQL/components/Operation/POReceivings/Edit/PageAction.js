import { receivingFormActions } from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingFormContext'

export default (_, { pageState }) => receivingFormActions(pageState, true)
