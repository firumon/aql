import { useConsumptionEditContext } from 'src/_ui/AQL/composables/Operation/OutletConsumptions/Edit/useConsumptionEditContext'

export default (props, context) => {
  const { canEdit, validate } = useConsumptionEditContext(context)

  const goToView = ({ nav, resourceRecord }) => {
    const code = resourceRecord.code.value
    if (code) nav.goTo('view', { code })
    else nav.goTo('index')
  }

  return {
    showFormActions: true,
    get actions () { return canEdit.value ? ['cancel', 'submit'] : ['cancel'] },
    submitLabel: 'Update',
    cancel: (_name, context) => {
      goToView(context)
      return false
    },
    submit: () => {
      const message = validate()
      if (message) return { valid: false, message }
    },
    onSubmitSuccess: (_result, context) => goToView(context)
  }
}
