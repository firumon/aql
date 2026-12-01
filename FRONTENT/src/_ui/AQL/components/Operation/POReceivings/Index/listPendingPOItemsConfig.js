export default ({ view }) => ({
  item: {
    ...view.item,
    captions: ['{PurchaseOrderCode} · {displayOrderProgressLabel} | {$supplier.Name}', '{displayBalance}']
  }
})
