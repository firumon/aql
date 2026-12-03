# PROCUREMENT Sheet Structure

## Purpose
This document describes the procurement-related sheet families used for purchasing workflow.

## Purchase Requisition fields

- `PurchaseRequisitions`: `Code, PRDate, RequiredDate, Username, Remarks, Progress, ProgressCancelledAt, ProgressCancelledBy, ProgressCancelledComment, Status, AccessRegion, CreatedAt, UpdatedAt, Revision, CreatedBy, UpdatedBy`.
- Parent progress: `Open`, `Partially Quoted`, `Fully Quoted`, `Closed`, `Cancelled`. The default is `Open`.
- Cancel saves the time in `ProgressCancelledAt` (`datetime`), the user in `ProgressCancelledBy` (`text`), and the required reason in `ProgressCancelledComment` (`textarea`). Closed and Cancelled PRs cannot be edited.
- `PurchaseRequisitionItems`: `Code, PurchaseRequisitionCode, SKU, Quantity, QuotedQuantity, RFQCodes, Progress, Status, CreatedAt, UpdatedAt, Revision, CreatedBy, UpdatedBy`.
- Item progress: `Open`, `Partially Quoted`, `Fully Quoted`. Defaults: `Quantity: 1`, `QuotedQuantity: 0`, `RFQCodes: ''`, `Progress: 'Open'`, `Status: 'Active'`.
- `Username` stores the creator's name. Editing a PR keeps that name. Older blank names stay blank.
- Item status uses `Active` and `Inactive`. A saved item keeps its code. Removing it queues deactivation in the composite save.
- The parent no longer has procurement, warehouse, type, priority, or approval stamp fields. Items no longer have description or UOM fields.
- `Remarks` is a textarea. Add and owner edits do not need it. A non-owner edit needs non-blank remarks. View shows saved remarks with line breaks.
- The six PR list keys are `MyOpen`, `AllOpen`, `PartiallyQuoted`, `FullyQuoted`, `Closed`, and `Cancelled`. `MyOpen` is the default and has no view permission gate. `AllOpen` needs `RFQs:create`.
- PRs and PR items seed `AccessPolicy: '77333'`. The PR region source uses `AccessRegion` and the saving user's region. PR items have no region column, so their blank region source gives no row region check.
- These seeds do not bypass PR read/update rights or region limits. See [PR visibility and access](WORKFLOW_PROCUREMENT.md#pr-visibility-and-access).
- See [PR states and form](WORKFLOW_PROCUREMENT.md#purchase-requisition-states-and-form) for the live node rules and known caller gaps.

## Current Procurement Resources
- `Procurements`
- `PurchaseRequisitions`
- `PurchaseRequisitionItems`
- `RFQs`
- `RFQItems`
- `RFQSuppliers`
- `SupplierQuotations`
- `SupplierQuotationItems`
- `PurchaseOrders`
- `PurchaseOrderItems`
- `POReceivings`
- `POReceivingItems`
- `GoodsReceipts`
- `GoodsReceiptItems`
- `POFulfillments`
- `Purchases`
- `PurchaseItems`
- `PurchasePayments`

## Structural Expectations
- parent/child workflow sheets are used across the procurement process
- workflow/progress tracking may require action/progress columns depending on current configuration

## RFQ Supplier Assignment/Send Lifecycle

- `RFQSuppliers.Progress` uses `ASSIGNED`, `SENT`, `RESPONDED`, and `CANCELLED`. Assignment, send, reply, and cancel times, users, and comments use their matching columns. `ProgressCancelledComment` is a `textarea`.
- **Manage Suppliers**: `ManageSuppliers` is the single supplier action at `/operation/rfqs/{code}/manage-suppliers`. It is shown for `DRAFT`, `ASSIGNED`, and `SENT`. A `CLOSED` or `CANCELLED` RFQ is read-only on this page.
- **Assigned Suppliers**: This card lists all `Status: Active` supplier rows on the RFQ, including `CANCELLED` rows. Non-`RESPONDED` rows can move between `ASSIGNED`, `SENT`, and `CANCELLED`. `RESPONDED` rows are locked. Cancel needs a `Cancellation Reason`, saved to `ProgressCancelledComment`. Moving back to `ASSIGNED` clears `SentDate` and all send, reply, and cancel stamps and comments. Moving to `SENT` keeps an existing send date, or uses today if blank. It saves send stamps and clears reply and cancel stamps and comments.
- **Add New Suppliers**: This card offers active master `Suppliers` with no active supplier row on this RFQ. Existing `CANCELLED` rows stay in the first card and are not offered here. New rows start as `ASSIGNED`. Adding them moves a `DRAFT` RFQ to `ASSIGNED`. The unique pair is `RFQCode+SupplierCode`.
- **RFQ State**: After supplier status changes, only active, non-cancelled rows count. Any `SENT` or `RESPONDED` row means `RFQs.Progress = SENT`. Otherwise, any `ASSIGNED` row means `ASSIGNED`. No such rows means `DRAFT`.
- **Procurement State**: When at least one active, non-cancelled row remains and all are `SENT` or `RESPONDED`, the linked procurement can advance to `RFQ_SENT_TO_SUPPLIERS`. Its own state rules still apply. When the RFQ drops to `ASSIGNED` or `DRAFT`, a procurement at `RFQ_SENT_TO_SUPPLIERS` rolls back to `RFQ_GENERATED`.
- **Supplier Reply**: A first saved quotation changes the matching supplier row to `RESPONDED` and saves `ProgressRespondedAt`, `ProgressRespondedBy`, and `ProgressRespondedComment`. `SupplierQuotations.Date` stores the supplier's stated reply date. If the send was not recorded, the send comment says it was inferred and `SentDate` stays blank.
- **Close**: `Close` moves an RFQ from `SENT` to `CLOSED`. Optional `Closing Remarks` is saved from `Comment` to `ProgressClosedComment`. The action saves `ProgressClosedAt` and `ProgressClosedBy`. PO creation can also close an RFQ after full item coverage.
- **Cancel**: The RFQ View dialog can cancel `DRAFT`, `ASSIGNED`, or `SENT` RFQs. An active quotation or an active, non-cancelled purchase order blocks it. A reason is required. Cancel reverses PR items' `QuotedQuantity` and `RFQCodes`. It leaves `RFQSuppliers` rows untouched in their current `Progress` state. It cancels the linked `Procurements` row and saves `ProgressCancelledAt`, `ProgressCancelledBy`, and `ProgressCancelledComment`.

## Procurement, RFQ, and RFQ Item Sheets
- All three sheets use five audit columns at the end: `CreatedAt`, `UpdatedAt`, `Revision`, `CreatedBy`, and `UpdatedBy`.
- **Procurements** has 15 columns: `Code, Progress, ProgressCancelledAt, ProgressCancelledBy, ProgressCancelledComment, InitiatedDate, CreatedUser, CreatedRole, Status, AccessRegion`, then five audit columns.
- **RFQs** has 39 columns: 34 business, state, and region columns, then five audit columns. The 34 columns are `Code, ProcurementCode, PurchaseRequisitionCodes, RFQDate, QuotationSubmissionDeadline, RequiredBy, WarehouseCode, Type, TypeReferenceCode, Priority, Username, Remarks, Progress, ProgressClosedComment, ProgressClosedAt, ProgressClosedBy, ProgressCancelledAt, ProgressCancelledBy, ProgressCancelledComment`, 13 requirement columns (`RequirementPrice`, `RequirementPackaging`, `RequirementPaymentTerms`, `RequirementCreditPeriod`, `RequirementShippingTerms`, `RequirementLeadTime`, `RequirementQuotationValidity`, `RequirementShipmentGrouping`, `RequirementExtraCharges`, `RequirementRefundableTaxAmount`, `RequirementItemAvailability`, `RequirementPartialOrderAcceptance`, `RequirementQuality`), `Status`, and `AccessRegion`.
- RFQs require `ProcurementCode`, `RFQDate`, `QuotationSubmissionDeadline`, `RequiredBy`, `WarehouseCode`, `Type`, `Priority`, and `Username`. `PurchaseRequisitionCodes` is an optional CSV of PR codes. Progress values are `DRAFT`, `ASSIGNED`, `SENT`, `CLOSED`, and `CANCELLED`. Type options are `STOCK`, `PROJECT`, `SALES`, and `ASSET`. Priority options are `Low`, `Medium`, `High`, and `Urgent`.
- The RFQ region source checks `WarehouseCode` through `Warehouses`, then uses the user as a fallback. RFQ settings include 13 names, including Quality, in `RFQRequirements`, `DefaultQuotationSubmissionDays` set to 14, and `DefaultRequiredByDays` set to 30. The five list views are `Drafts`, `Assigned`, `Sent` (labelled `Out for Quoting`), `Closed`, and `Cancelled`. Each has `actions: false`. `Assigned` needs `manageSuppliers`. `Sent` needs `any,manageSuppliers,close,cancel`.
- `RequirementQuality` is the scaled Quality rule. It compares item quality to the requested specification. Higher is better (`order: asc`).
- The Select Requirements list keeps catalogue order. Its Weight input uses 0 to turn a requirement off and 1 to 10 to turn it on. A checkbox starts at weight 1. The option step keeps its separate 1 to 10 input.
- Step 1 has two contents: Select From Pending PRs and Items to Quote. The PR card hides when there are no eligible PRs or PR read access is missing. PR chips show time left or time overdue from RequiredDate. Item quantity and delete sit on the first line. Description uses two rows below. The supplier picker shows No Supplier Selected until a supplier is picked.
- Requirement values are stored as JSON in their matching `Requirement*` columns. A value has `name`, `type`, and `weight`. Scaled values also have `order`; fixed values have `options`.
- **RFQItems** has 14 columns: `Code, RFQCode, PurchaseRequisitionItemCodes, SKU, Quantity, UOM, Description, Allocations, Status`, then five audit columns. Its code prefix is `RFQI`, parent is `RFQs`, required headers are `Code,RFQCode,SKU,Quantity`, and defaults are `Status: Active` and `Quantity: 1`. The form fills `UOM` from the SKU and does not let users edit it. `Allocations` stores JSON with PR item codes as keys and allocated quantities as values; `excess` stores quantity not allocated to a PR item.

## Supplier Quotation Response Capture

- `SupplierQuotations` has 42 columns before audit fields. Links and quote details are `Code`, `ProcurementCode`, `RFQCode`, `RFQSupplierCode`, `SupplierCode`, `Date`, `ValidUntilDate`, `SupplierQuotationReference`, `Username`, and `Remarks`.
- `RFQCode` and `RFQSupplierCode` can be blank for a direct quote. The required fields are
  `ProcurementCode`, `SupplierCode`, `Date`, `Username`, and `Currency`. When `RFQCode` is blank,
  `AccessRegion` comes from the user.
- `PartialQuoting` allows `Yes` or `No` and starts as `No`.
- Fulfillment columns are `ItemFulfillment`, `QuantityFulfillment`, `DeliveryFulfillment`, and `QualityFulfillment`. Item fulfillment is `Yes` when all RFQ items are quoted. Quantity fulfillment is `Yes` when every quoted line meets the requested quantity. Both fields also allow `No`. Delivery and quality allow `Yes`, `No`, and `Partial`.
- Money columns are `Currency`, `SubtotalAmount`, `DiscountAmount`, `TaxAmount`, `RecoverableTaxAmount`, `ExtraCharges`, `ExtraChargesBreakup`, and `TotalAmount`. The charge split is JSON with `freight`, `commission`, `handling`, and `other`. Total is subtotal minus discount, plus tax and extra charges.
- The remaining columns are `RequirementFulfillment`, `Progress`, `ProgressVerifiedAt`, `ProgressVerifiedBy`, `ProgressVerifiedComment`, `ProgressSelectedAt`, `ProgressSelectedBy`, `ProgressSelectedComment`, `ProgressRejectedAt`, `ProgressRejectedBy`, `ProgressRejectedComment`, `ProgressCancelledAt`, `ProgressCancelledBy`, `ProgressCancelledComment`, `ProgressClosedAt`, `ProgressClosedBy`, `ProgressClosedComment`, `Status`, and `AccessRegion`.
- `Progress` starts as `RECEIVED`. It allows `RECEIVED`, `VERIFIED`, `SELECTED`, `PO_GENERATED`, `CLOSED`, `REJECTED`, and `CANCELLED`.
- `SupplierQuotationItems` has 16 columns before audit fields. They are `Code`, `SupplierQuotationCode`,
  `RFQItemCode`, `SKU`, `SupplierItemCode`, `TaxCode`, `UOM`, `Description`, `Quantity`, `Rate`, `MOQ`,
  `QualityFulfillment`, `DeliveryFulfillment`, `Avoided`, `Remarks`, and `Status`. Quality uses
  `LOW`, `SAME`, or `HIGH`. Delivery uses `Yes` or `No`. The line amount is quantity times net rate.
  The required fields are `SupplierQuotationCode`, `SKU`, and `UOM`. `RFQItemCode` can be blank.
  When both codes are filled, the `SupplierQuotationCode+RFQItemCode` pair must be unique.
- `SupplierItemCode` holds the supplier's own item or part code. `TaxCode` links to `Taxes`. Both
  are optional and appear only on quote Add and Edit. A new line starts with `SKU.TaxCode` when
  the SKU has one. Clearing it saves a blank. The code serves as a reference. Users enter the quote
  discount, tax, recoverable tax, and extra charges themselves.
- `MOQ` is the minimum order quantity. It starts at `0`. `Avoided` starts blank. Its only set value is `Yes`, which marks an item left out during partial selection. Consumers should use items with a blank `Avoided`.
- Both sheets end with `CreatedAt`, `UpdatedAt`, `Revision`, `CreatedBy`, and `UpdatedBy`.

### Requirement answers

`RequirementFulfillment` holds one JSON object keyed by RFQ requirement column. A scaled answer stores a number in `value`. A fixed answer stores the chosen option in `option`. Use `null` when the supplier gives no answer. Both shapes allow a `note`.

```json
{
  "RequirementPrice": { "type": "scaled", "value": 4500 },
  "RequirementPaymentTerms": { "type": "fixed", "option": "Full After Delivery", "note": "As quoted" }
}
```

See [the procurement workflow](WORKFLOW_PROCUREMENT.md#supplier-quotations) for supplier replies, decline reasons, progress, and evaluation.

## Purchase Order

- `PurchaseOrders` has 39 columns before audit fields. Links and dates are `Code`, `SupplierCode`,
  `ProcurementCodes`, `SupplierQuotationCodes`, `PODate`, `ExpectedDeliveryDate`, `ShipToWarehouseCode`,
  and `Username`. The two plural code fields store comma-separated lists. The ship-to warehouse
  sets `AccessRegion`, with the user as the fallback.
- `SupplierQuotationCodes` can be blank for a direct order. The required fields are
  `SupplierCode`, `ProcurementCodes`, `PODate`, `ShipToWarehouseCode`, and `Currency`.
- Money fields are `Currency`, `SubtotalAmount`, `DiscountAmount`, `TaxAmount`, `RecoverableTaxAmount`,
  `ExtraCharges`, `ExtraChargesBreakup`, and `TotalAmount`. Currency starts as `AED`. Amounts start
  at zero. The charge split has four keys: `freight`, `commission`, `handling`, and `other`.
- `Requirements` is a JSON object for agreed terms. It starts as `{}`. `Settings.PORequirements`
  lists all 13 names from the shared [procurement requirements catalogue](../FRONTENT/src/_resource/Operation/Procurements/composables/useProcurementRequirements.js).
  `Remarks` holds order remarks. `InternalNotes` holds the team’s own notes.
- The other header fields are `Progress`, `Status`, `AccessRegion`, and the progress stamps.
  The Approved, Sent, Acknowledged, Supplier Confirmed, Received, Closed, and Cancelled steps
  each have `At` and `By` fields. Supplier Confirmed, Closed, and Cancelled also have `Comment`
  fields. Progress starts as `CREATED`.
- `PurchaseOrderItems` has 12 columns before audit fields. They are `Code`, `PurchaseOrderCode`,
  `SupplierQuotationItemCodes`, `SKU`, `UOM`, `SupplierItemCode`, `Description`, `Quantity`, `Rate`,
  `TaxCode`, `Remarks`, and `Status`. `SupplierQuotationItemCodes` holds the source
  `SupplierQuotationItems.Code` values as a comma-separated list (CSV). This field can be blank.
  The required fields are `PurchaseOrderCode`, `SKU`, and `Quantity`.
- `UniqueCompositeHeaders` is empty. The same SKU can be on separate lines when the rate,
  tax code, or supplier item code differs. Quantity and Rate start at zero.
- In the PO rebuild, the line starts with the quote item's `TaxCode`. It uses `SKU.TaxCode` if
  the quote field is blank. Users can change or clear this link to `Taxes`. It is for reference.
  Users edit the PO header's `DiscountAmount`, `TaxAmount`, `RecoverableTaxAmount`, and
  `ExtraChargesBreakup` directly.
- Both sheets start with `Status` set to `Active` and end with `CreatedAt`, `UpdatedAt`,
  `Revision`, `CreatedBy`, and `UpdatedBy`.

The `PurchaseOrders.ListViews` seed has eight views. All eight turn off row actions.

| View key | Rows |
|---|---|
| `OpenOrders` | Default tab. Active orders from `CREATED` through `RECEIVED`. |
| `PendingApproval` | Active `CREATED` orders. Needs approve or cancel access. |
| `ReadyToSend` | Active `APPROVED` orders. Needs send or cancel access. |
| `AwaitingItems` | Active `SENT`, `ACKNOWLEDGED`, and `SUPPLIER_CONFIRMED` orders. |
| `DueIn7Days` | Active open orders due within seven days, including overdue orders. |
| `Done` | Active `CLOSED` and `CANCELLED` orders, newest settled first. |
| `UnorderedItems` | Read-only alert for accepted quote items missing from active open orders. Needs read access to `SupplierQuotations`. |
| `QtyDiscrepancy` | Read-only alert for active open order lines with different ordered and quoted quantities. Needs read access to `SupplierQuotations`. |

See [Purchase Orders seed settings](UI_LIST_VIEWS_ITEMS.md#purchase-orders-seed-settings)
for what each row shows.

On existing resource rows, **Sync APP.Resources from Code** updates `RequiredHeaders`. It keeps
saved `ListViews` with view entries, along with filled `AccessRegionSource`, `Settings`, and `Options`.
Use **Manage Lists** to apply the new captions and permissions to saved quote and order views.

See [the purchase order workflow](WORKFLOW_PROCUREMENT.md#33-purchase-order-module-purchaseorders)
for order rules, notes, cancellations, and the receiving handoff.

## PO Receiving And Goods Receipts
- **PO Receiving Header**: `POReceivings` stores `Code`, `ProcurementCodes`, `PurchaseOrderCode`, `SupplierCode`,
  `WarehouseCode`, `Date`, `SupplierReference`, `Username`, `Remarks`, `Progress`,
  `ProgressConfirmedAt`, `ProgressConfirmedBy`, `ProgressConfirmedComment`, `ProgressCompletedAt`, `ProgressCompletedBy`,
  `ProgressCancelledAt`, `ProgressCancelledBy`, `ProgressCancelledComment`, `Status`, and `AccessRegion`, followed by the five audit columns.
  Required fields are `ProcurementCodes,PurchaseOrderCode,SupplierCode,WarehouseCode,Date,Username`.
  `ProcurementCodes` holds the comma-separated codes from the PO. `SupplierReference` is optional.
  Defaults are `Status: Active` and `Progress: DRAFT`. Progress options are `DRAFT`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, and `CANCELLED`.
  Relations link to the purchase order, supplier, and warehouse.
- **Access region**: The seed checks `WarehouseCode` in `Warehouses`, then `PurchaseOrderCode` in `PurchaseOrders`, then the user's region.
- **Receiving actions**: All three action seeds use `confirm: false`. Confirm and Cancel use `kind: mutate`.
  `Confirm` moves `DRAFT` to `CONFIRMED` and has an optional comment.
  `SettleItems` opens the settlement page from `CONFIRMED` or `IN_PROGRESS`.
  The Purchase menu has a Settle Received Items link at `/operation/po-receivings/settle-items`. It requires `canSettleItems`.
  `Cancel` moves `DRAFT` or `CONFIRMED` to `CANCELLED` and needs a cancellation reason.
- **PO Receiving Items**: `POReceivingItems` stores `Code`, `POReceivingCode`, `PurchaseOrderItemCode`, `SKU`, `UOM`,
  `Quantity`, `Type`, `Resolution`, `Progress`, `Comment`,
  `ProgressInProgressAt`, `ProgressInProgressBy`, `ProgressInProgressComment`,
  `ProgressCompletedAt`, `ProgressCompletedBy`, `ProgressCompletedComment`, and `Status`, followed by the five audit columns.
  Required fields are `POReceivingCode,PurchaseOrderItemCode,SKU,Quantity,Type,Resolution`.
  Defaults are `Status: Active`, `Quantity: 0`, and `Progress: PENDING`.
  Type options are `Accepted` and `Rejected`. Accepted rows use `STOCK`. Rejected rows use `RETURN`, `DISPOSE`, or `NONE`.
  Progress options are `PENDING`, `IN_PROGRESS`, `COMPLETED`, and `CANCELLED`.
  Relations link to the purchase order item, SKU (shown by product name), and UOM.
  Both receiving resources have blank `UniqueHeaders` and `UniqueCompositeHeaders`. One PO item can have accepted and rejected rows.
- **Item actions**: Each action takes an optional comment. The action comment goes in the progress stamp. The inspection comment stays in `Comment`.
  - `MarkGRNGenerated` moves an accepted `STOCK` item from `PENDING` to `IN_PROGRESS`.
  - `MarkStocked` moves an accepted `STOCK` item from `PENDING` or `IN_PROGRESS` to `COMPLETED`.
  - `MarkReturned` moves a rejected `RETURN` item from `PENDING` to `COMPLETED`.
  - `MarkDisposed` moves a rejected `DISPOSE` item from `PENDING` to `COMPLETED`.
- **Receiving list views**: `OpenReceivings` (default), `Drafts`, and `Done` open receiving records.
  `PendingPOItems`, `AwaitingGRN`, `AwaitingStock`, and `PendingReturns` show read-only item rows.
  `PendingSettlement` opens the Settle Items page and requires `settleItems`.
  `PendingPOItems` needs purchase order read access. All eight views hide row actions.
  See [PO Receivings seed settings](UI_LIST_VIEWS_ITEMS.md#po-receivings-seed-settings).
- **Existing APP.Resources rows**: Sync APP.Resources from Code protects `Menu`, `AccessRegionSource`, `ListViews`, and `Options`.
  To apply these seed values to an existing row, update those cells separately.
- **Goods Receipts**: `GoodsReceipts` stores finalized GRN headers linked to `ProcurementCode`, `PurchaseOrderCode`, and `POReceivingCode`; invalidation is represented by `Status = Inactive`.
- **Goods Receipt Items**: `GoodsReceiptItems.Qty` stores accepted quantity only, derived as `max(ReceivedQty - DamagedQty - RejectedQty, 0)` at GRN generation.
- **Procurement Progress**: saving a PO receiving draft can move `PO_ISSUED` to `GOODS_RECEIVING`; generating GRN moves procurement to `GRN_GENERATED`; invalidating a GRN rolls the receiving back to `CONFIRMED` and procurement to `GOODS_RECEIVING` unless procurement is already `COMPLETED`.

## Direct Purchases

`Purchases` holds the main record for a direct purchase. `PurchaseItems` holds the items and their stock counts.
`PurchasePayments` holds each payment. Both child sheets link to the purchase by `PurchaseCode`.
The three sheets use the operation scope and end with `CreatedAt`, `UpdatedAt`, `Revision`, `CreatedBy`, and `UpdatedBy`.
All three default to `Status: Active`. Both unique header settings are blank for all three.

### Columns and defaults

- **`Purchases`** (`PUR`, 5 digits). Its 29 columns before audit are `Code`, `Date`, `SupplierCode`, `SupplierName`,
  `WarehouseCode`, `SupplierInvoiceNo`, `Currency`, `TaxInclusive`, `Username`, `SubtotalAmount`, `DiscountAmount`,
  `TotalTaxableAmount`, `TaxAmount`, `TaxDetails`, `ExtraCharges`, `ExtraChargesBreakup`,
  `RoundOffAmount`, `Remarks`, `Progress`, `ProgressConfirmedAt`,
  `ProgressConfirmedBy`, `ProgressConfirmedComment`, `ProgressCompletedAt`, `ProgressCompletedBy`, `ProgressCancelledAt`,
  `ProgressCancelledBy`, `ProgressCancelledComment`, `Status`, and `AccessRegion`.
  - The sheet requires `Date`, `Currency`, and `Username`. Each of `SupplierCode`, `SupplierName`, and
    `WarehouseCode` is optional at sheet level. The app rule calls for at least one of the two supplier fields.
  - `Progress` defaults to `DRAFT`. It also allows `CONFIRMED`, `COMPLETED`, and `CANCELLED`.
  - `Currency` defaults to `AED`. `TaxInclusive` defaults to the text `FALSE` and also allows `TRUE`.
    `SubtotalAmount`, `DiscountAmount`, `TotalTaxableAmount`, `TaxAmount`, `ExtraCharges`, and
    `RoundOffAmount` each default to `0`. `TaxDetails` defaults to `[]`.
    `ExtraChargesBreakup` defaults to `{"freight":0,"commission":0,"handling":0,"other":0}`.
  - The app works out the total, amount paid, stock status, and payment status as it reads the purchase.
- **`PurchaseItems`** (`PURI`, 6 digits). Its 14 columns before audit are `Code`, `PurchaseCode`, `SKU`,
  `Quantity`, `StockedQuantity`, `Rate`, `DiscountAmount`, `TaxCode`, `TaxableAmount`, `TaxAmount`, `LineTotal`,
  `Remarks`, `Progress`, and `Status`.
  - The sheet requires `PurchaseCode`, `SKU`, and `Quantity`.
  - The app gets the unit of measure from the matching `SKUs` row.
  - `Quantity`, `StockedQuantity`, `Rate`, `DiscountAmount`, `TaxableAmount`, `TaxAmount`, and `LineTotal` each
    default to `0`. `TaxCode` defaults to empty text. `Progress` defaults to `PENDING`. It also allows
    `PARTIAL`, `STOCKED`, and `CANCELLED`.
- **`PurchasePayments`** (`PPAY`, 6 digits). The columns before audit are `Code`, `PurchaseCode`, `Date`, `Amount`,
  `Mode`, `Reference`, `Remarks`, `Username`, `Status`, and `AccessRegion`.
  - The sheet requires `PurchaseCode`, `Date`, `Amount`, `Mode`, and `Username`. `Amount` defaults to `0`.
    The mode choices are Cash, Cheque, Bank Transfer, Card, and Other.
  - Payment rows use `Status` to show whether a payment is active or voided.

### Access region and round-off

- For `Purchases`, `AccessRegionSource` checks `WarehouseCode` in `Warehouses` first. A blank or failed warehouse
  lookup goes to `SupplierCode` in `Suppliers`. A blank or failed supplier lookup goes to the user's region.
- `PurchaseItems` leaves `AccessRegionSource` blank. For `PurchasePayments`, the seed looks up `PurchaseCode` in
  `Purchases`. A blank or failed lookup goes to the user's region.
- `Purchases.Settings` seeds the number `PaymentRoundOffMultiplier` at `5`. The payment rule multiplies the currency's
  `RoundingInterval` by this number to get the largest allowed round-off. A value of `0` turns off round-off.

### Actions and lists

All six action seeds use `confirm: false`. The five purchase actions use the purchase code as the subtitle.

| Action | When it is shown | What the seed does |
|---|---|---|
| `Confirm` | `DRAFT` purchase | Sets `Progress` to `CONFIRMED`. Takes an optional confirmation comment. |
| `PostStock` | The seed checks `Progress = CONFIRMED`. The app checks that stock is still due. | Opens the `post-stock` action page. |
| `RecordPayment` | The seed allows `CONFIRMED` and `COMPLETED`. The app checks whether you can add or void a payment. | **Manage Payments** opens the `record-payment` action page. |
| `Cancel` | `DRAFT` purchase | Sets `Progress` to `CANCELLED`. Needs a cancellation reason. |
| `ForceCancel` | `CONFIRMED` or `COMPLETED` purchase | Opens the `force-cancel` action page. |
| `Void` | Active payment | Sets the payment's `Status` to `Inactive`. |

`Purchases` seeds six list views. `OpenPurchases` is the default. `Drafts` and `Done` also open the purchase record.
`PendingStock` and `PendingPayment` open their action pages and check the matching permission.
`PendingStockItems` is read-only. All six hide row actions.
See [Purchases seed settings](UI_LIST_VIEWS_ITEMS.md#purchases-seed-settings).

The Purchase menu links to Purchases, Post Purchase Stock, and Record Purchase Payment. The last two need
`canPostStock` and `canRecordPayment`, in that order.

### Existing APP.Resources rows

Sync APP.Resources from Code refreshes `Purchases.DefaultValues` and `Purchases.UIFields`.
It keeps a filled `Purchases.Options` cell. Remove the old `StockStatus` and `PaymentStatus` keys
from that cell to apply the new options.

### Stock movement links

`StockMovements.Options.ReferenceType` includes `Purchase` for stock posted from a purchase and
`PurchaseCancel` for stock taken back on full cancellation. `ReferenceCode` holds the purchase code.
The stock posting link uses `ReferenceItemCode` for the purchase item code.

Sync APP.Resources from Code keeps a filled `Options` cell on the existing `StockMovements` row.
Add both values to that cell's `ReferenceType` list and keep the options already saved there.

## Canonical Detail Owners
- Workflow detail: [WORKFLOW_OUTLET_OPERATIONS.md](F:/AQL/Documents/WORKFLOW_OUTLET_OPERATIONS.md)
- Resource metadata rules: [SCHEMA_RESOURCE_COLUMNS.md](F:/AQL/Documents/SCHEMA_RESOURCE_COLUMNS.md)

## Maintenance Rule
Update this file when:
- a procurement sheet is added, removed, or repurposed
- procurement structure expectations change materially
