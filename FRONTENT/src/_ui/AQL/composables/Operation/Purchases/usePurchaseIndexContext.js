import { computed } from 'vue'
import usePurchasePulse from 'src/_resource/Operation/Purchases/Data/usePurchasePulse'
import { PROGRESS_META } from 'src/_resource/Operation/Purchases/composables/usePurchaseProgress'
import { useCurrencyResource } from 'src/_resource/Master/Currencies/composables/useCurrencyResource'
import { useAQLConfig } from 'src/_ui/AQL/composables/useAQLConfig'

export function usePurchaseIndexContext () {
  const pulse = usePurchasePulse()
  const { _C } = useCurrencyResource()

  const spendWatch = computed(() => {
    const { thisMonthPurchases, totalBalanceDue } = pulse.value.PurchaseSpendWatch
    return [
      {
        label: 'This Month Purchases',
        number: _C(thisMonthPurchases.amount, true),
        unit: `${thisMonthPurchases.count} purchases`
      },
      {
        label: 'Total Balance Due',
        number: _C(totalBalanceDue.amount, true),
        unit: `${totalBalanceDue.count} unpaid`,
        color: totalBalanceDue.amount > 0 ? 'negative' : 'positive'
      }
    ]
  })

  const fulfillmentWatch = computed(() => {
    const {
      draftCount,
      pendingStockCount,
      pendingStockBreakdown,
      pendingStockQty,
      pendingStockItemLineCount,
      pendingPaymentCount,
      pendingPaymentBreakdown
    } = pulse.value.PurchaseFulfillmentWatch
    return [
      {
        label: 'Draft Purchases',
        number: draftCount,
        color: 'grey-7'
      },
      {
        label: 'Pending Stock',
        number: pendingStockCount,
        unit: `${pendingStockBreakdown.pending} pending · ${pendingStockBreakdown.partial} partial`,
        color: 'orange-9'
      },
      {
        label: 'Pending Stock Qty',
        number: pendingStockQty,
        unit: `${pendingStockItemLineCount} item lines`,
        color: 'deep-orange'
      },
      {
        label: 'Pending Payment',
        number: pendingPaymentCount,
        unit: `${pendingPaymentBreakdown.unpaid} unpaid · ${pendingPaymentBreakdown.partial} partial`,
        color: 'negative'
      }
    ]
  })

  const pipeline = computed(() => Object.entries(pulse.value.PurchasePipeline).map(([state, count]) => ({
    ...PROGRESS_META[state],
    count
  })))

  return { ui: useAQLConfig(), spendWatch, fulfillmentWatch, pipeline }
}
