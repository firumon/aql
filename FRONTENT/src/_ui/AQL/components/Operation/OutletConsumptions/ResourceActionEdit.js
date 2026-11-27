import { useConsumptionEditAccess } from 'src/_ui/AQL/composables/Operation/OutletConsumptions/useConsumptionEditAccess'

export default () => {
  const { editAccess } = useConsumptionEditAccess()
  return { show: (record) => editAccess(record).allowed }
}
