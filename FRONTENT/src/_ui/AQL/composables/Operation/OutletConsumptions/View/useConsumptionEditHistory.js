import { computed } from 'vue'
import { useSkuResource } from 'src/_resource/Master/SKUs/composables/useSkuResource'
import { parseEditHistory } from 'src/_resource/Operation/OutletConsumptions/composables/useConsumptionEdit'
import { parseAnyDate } from 'src/utils/dateHelpers'
import { useConsumptionViewContext } from './useConsumptionViewContext'

const dateTimeLabel = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'medium' })

export function useConsumptionEditHistory () {
  const { resourceRecord, ui } = useConsumptionViewContext()
  const { skuLabelText } = useSkuResource()
  const entries = computed(() => parseEditHistory(resourceRecord.record.value?.EditHistory)
    .filter((entry) => entry?.at && Array.isArray(entry.changes))
    .map((entry, index) => {
      const date = parseAnyDate(entry.at)
      return {
        key: `${entry.at}:${index}`,
        time: date ? dateTimeLabel.format(date) : entry.at,
        by: entry.by,
        comment: entry.comment,
        changes: entry.changes.filter((change) => change?.sku).map(({ sku, from, to }) => ({
          sku,
          name: skuLabelText(sku),
          transition: `${from} → ${to}`
        }))
      }
    }))
  return { ui, entries }
}
