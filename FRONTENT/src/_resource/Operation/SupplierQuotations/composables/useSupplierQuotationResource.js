import { computed } from 'vue'
import { useRecord } from 'src/composables/resources/useRecord'
import { textOrRef } from 'src/utils/appHelpers'
import { CANCELLED, isActiveRow, progressOf } from './useSupplierQuotationProgress'
import { isQuotedItem } from './useSupplierQuotationTotals'

export const RESOURCE_NAME = 'SupplierQuotations'
export const ITEMS_RESOURCE = 'SupplierQuotationItems'

const EMPTY = Object.freeze([])
const EMPTY_MAP = new Map()

const addToIndex = (index, key, row) => {
  if (!key) return
  if (!index.has(key)) index.set(key, [])
  index.get(key).push(row)
}

export function useSupplierQuotationResource () {
  const record = useRecord()
  return record.remember('useSupplierQuotationResource', () => {
    const quotations = computed(() => record.enriched(RESOURCE_NAME))
    const quotationIndex = computed(() => {
      const quotationsByRfq = new Map()
      const quotationsBySupplier = new Map()
      const participatingByRfq = new Map()
      const activeQuotations = []

      for (const row of quotations.value) {
        addToIndex(quotationsByRfq, row.RFQCode, row)
        addToIndex(quotationsBySupplier, row.SupplierCode, row)
        if (!isActiveRow(row)) continue
        activeQuotations.push(row)
        if (row.Status === 'Active' && progressOf(row) !== CANCELLED) addToIndex(participatingByRfq, row.RFQCode, row)
      }
      return { quotationsByRfq, quotationsBySupplier, participatingByRfq, activeQuotations }
    })

    const itemIndex = computed(() => {
      const itemsByQuotation = new Map()
      const activeItemsByQuotation = new Map()
      const activeItemsByRfqItem = new Map()
      const itemsByQuotationAndRfqItem = new Map()

      for (const item of record.enriched(ITEMS_RESOURCE)) {
        const parent = item.SupplierQuotationCode
        addToIndex(itemsByQuotation, parent, item)
        if (parent && item.RFQItemCode) {
          if (!itemsByQuotationAndRfqItem.has(parent)) itemsByQuotationAndRfqItem.set(parent, new Map())
          itemsByQuotationAndRfqItem.get(parent).set(item.RFQItemCode, item)
        }
        if (!isQuotedItem(item)) continue
        addToIndex(activeItemsByQuotation, parent, item)
        addToIndex(activeItemsByRfqItem, item.RFQItemCode, item)
      }
      return { itemsByQuotation, activeItemsByQuotation, activeItemsByRfqItem, itemsByQuotationAndRfqItem }
    })

    return {
      quotations, quotationIndex, itemIndex,
      activeQuotations: computed(() => quotationIndex.value.activeQuotations),
      quotationsByRfq: computed(() => quotationIndex.value.quotationsByRfq),
      quotationsBySupplier: computed(() => quotationIndex.value.quotationsBySupplier),
      itemsByQuotation: computed(() => itemIndex.value.itemsByQuotation),
      getSupplierQuotation: code => record.recordBy(RESOURCE_NAME, 'Code', textOrRef(code)),
      quotationsOfRfq: code => quotationIndex.value.quotationsByRfq.get(textOrRef(code)) || EMPTY,
      quotationsOfSupplier: code => quotationIndex.value.quotationsBySupplier.get(textOrRef(code)) || EMPTY,
      participatingQuotationsOf: code => quotationIndex.value.participatingByRfq.get(textOrRef(code)) || EMPTY,
      quotationItemsOf: code => itemIndex.value.activeItemsByQuotation.get(textOrRef(code)) || EMPTY,
      savedItemsByRfqItem: code => itemIndex.value.itemsByQuotationAndRfqItem.get(textOrRef(code)) || EMPTY_MAP,
      quotationsItemsForRfqItem: code => itemIndex.value.activeItemsByRfqItem.get(textOrRef(code)) || EMPTY
    }
  })
}
