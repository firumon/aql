import {
  mountReceivingForm, receivingWizard
} from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingFormContext'

export default {
  ...receivingWizard,
  sections: ['PageHeader'],
  contents: [...receivingWizard.contents, 'ReceivingConfirmation'],
  PropsPageHeader: { title: 'Create PO Receiving', reload: false },
  PropsReceivingConfirmation: { step: 3 },
  ready: context => mountReceivingForm(context)
}
