import {
  mountReceivingForm, receivingWizard
} from 'src/_ui/AQL/composables/Operation/POReceivings/useReceivingFormContext'

export default {
  ...receivingWizard,
  sections: ['PageHeader', 'EditLockBanner'],
  PropsPageHeader: { title: 'Edit PO Receiving', reload: false },
  ready: context => mountReceivingForm(context, true)
}
