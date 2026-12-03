# 📦 Procurement & Warehouse Inventory Workflow

## Purpose
This document is the canonical business and software workflow specification for supply chain, inbound procurement, product variants, and warehouse inventory management in AQL.

---

## 1. Supply Chain & Inbound Lifecycle

The procurement and inbound inventory cycle governs how stock is ordered from suppliers, imported into the UAE, inspected at the warehouse, and made available for commercial distribution:

```mermaid
graph TD
    PR[1. Purchase Requisition] --> RFQ[2. RFQ Dispatch to Suppliers]
    RFQ --> SQ[3. Supplier Quotation Response]
    SQ --> PO[4. Purchase Order Issuance]
    PO --> REC[5. PO Receiving & Quality Inspection]
    REC --> GRN[6. Goods Receipt Note (GRN)]
    GRN --> STK[7. Warehouse Stock Posting (WarehouseStorages)]
```

---

## Purchase Requisition states and form

A PR uses `Open`, `Partially Quoted`, `Fully Quoted`, `Closed`, and `Cancelled`. New PRs start
as `Open` and `Active`. Only active PRs that are not closed or cancelled can be edited.
Items use the same quote states, without `Closed`.

The PR form context has no step state. Its draft check needs a required date and at least one active
item. Each item needs an SKU and a number of at least 1 for its quantity. The same
SKU cannot appear twice. The opening PR date is today. The opening required date
is seven days from today, unless the caller gives another date.

The parent and items are live page nodes. Item picks and quantity changes update
those nodes as the user acts. Removing a saved item queues its deactivation.
Removing a new item drops it. Submit checks the live nodes. It does not rebuild them.
The PR payload no longer creates a Procurement or writes approval stamps.

The six list keys are `MyOpen`, `AllOpen`, `PartiallyQuoted`, `FullyQuoted`, `Closed`, and
`Cancelled`. My Open is the default. It shows the user's active Open PRs. All Open
needs RFQ create rights and shows all loaded active Open PRs. In the other four
lists, RFQ creators see all matching active PRs. Other users see their own PRs.
My Open shows the PR date without the owner name. All Open shows both.
Open and quote lists show the oldest first. Closed shows the newest first.
Cancelled shows the newest cancellation first, with the normal PR date sort fallback
when the stamp is missing. It shows the owner, who cancelled it, and the cancellation date. See
[PR sheet fields](SHEET_PROCUREMENT_STRUCTURE.md#purchase-requisition-fields).

The Index shows Open, Partially Quoted, Past Required Date, and Fully Quoted in a
2 by 2 grid. It hides the grid when all four counts are zero. The user bars group
active non-closed PRs by user and quote state, with the largest totals first.
Search and list tabs do not change these counts. Counts and user bars cover only
the user's PRs, unless the user has RFQ create rights. Row edit needs PR update
rights and either the same creator or RFQ create rights. Cancel on Index and View needs an active Open PR, Cancel rights, and either
the same creator or RFQ create rights. Cancel needs a reason. It sets Progress to
`Cancelled` and saves `ProgressCancelledAt`, `ProgressCancelledBy`, and
`ProgressCancelledComment`. Closed and Cancelled are terminal states.

Add and Edit show the required date and SKU picker in one step. Submit checks the
live parent and items, then saves them and opens View. View shows Code, PR Date,
Required By, Requested By, progress, item quantities, quote quantities, RFQ codes,
and non-blank Remarks. Remarks keep their line breaks. Owners do not see a Remarks
input. A non-owner editing an existing PR sees a required Remarks textarea. It
starts with the saved text, which can be kept or extended. Submit rejects blank
or space-only Remarks for a non-owner. Add and owner edits do not need Remarks.
The old Review and Revisions pages and their cards have been removed.

The View Items card shows the SKU, requested and quoted quantities, unit, line
progress, and linked RFQ codes. Its footer shows line count and both quantity totals.
The Workflow Timeline shows Created, Quoted when reached, and Closed or Cancelled
when reached. It keeps that stage order. Quote history uses active lines. Full quote
means the PR is Fully Quoted or every active line has a positive requested quantity
that is fully covered. The quote time comes from the latest linked RFQ date, with
its creation time as a fallback. Without a valid linked date it uses the PR update time.
Linked RFQ users are shown once each. Cancel shows its saved user, time, and reason.
Comments keep their line breaks.

RFQ read rights make RFQ chips open the RFQ View page. Without those rights, chips
stay neutral and cannot open a page. The View does not load or show RFQ details
without read rights. With read rights, it reloads RFQs on mount only when the loaded
list is empty and no reload is in progress. All three cards share one View context.


### PR quote allocation nodes

`usePurchaseRequisitionPayload.js` has four builders for RFQ quote amounts:
`planRequisitionFifoAllocations`, `buildRequisitionRfqFifoNodes`,
`buildRequisitionRfqAllocationNodes`, and `buildRequisitionRfqQuoteEditNodes`.
They use parent PR rows, all sibling item rows for each selected PR, and RFQ item
requests. Load every sibling row so PR totals stay correct.

- `planRequisitionFifoAllocations` shares each requested SKU quantity across the
  selected PRs in FIFO order. It uses the oldest PR date first, then creation
  time, then code. It accounts for amounts already quoted and allocations being
  edited. Any amount left after PR quantities are used goes into `excess`.
- `buildRequisitionRfqFifoNodes` builds PR update nodes from that plan. RFQ
  create and edit use it to save item allocations and update PR quote totals.
- `buildRequisitionRfqAllocationNodes`: each allocation is `{ itemCode, quantity }`.
  The quantity is the amount to add for this RFQ.
- `buildRequisitionRfqQuoteEditNodes`: each allocation is
  `{ itemCode, previousQuantity, quantity }`. These are this RFQ's old and new
  shares on the item. Use `quantity: 0` to remove a share or cancel an RFQ.
  Pass each item once. Several items and PRs may be passed in one call.

The builders return nodes for `pageState.applyNodes`. Bad input returns
`[{ valid: false, message }]`. An empty allocation list returns `[]`.
The bulk PR nodes use role `rfqAllocation` and need update rights on their own
resources. Replacing or cancelling an RFQ reverses its old allocations. The
RFQ item `Allocations` JSON stores the PR item shares and any `excess` amount.

Missing, inactive, or closed parents block the whole call. Selected items must
be active. Quote totals may go above the requested quantity. Edits add the new
share and subtract the old share, with zero as the lower limit. A zero total is
Open. A total at or above the requested amount is Fully Quoted. Other totals
are Partially Quoted.

RFQ codes are trimmed and kept once. A saved RFQ code is added when its new
share is above zero, and removed when that share is zero. Other RFQ codes stay.
A new code may be a batch ref object or a `$ref:RFQs.latest.code` string.
`batchRefList` carries that ref and the old codes to GAS for the join.
Editing or reversing an old share needs a saved RFQ code.

Each parent uses all its active items, including untouched siblings. It is Fully
Quoted when all are full, Open when all have zero quotes, and Partially Quoted
otherwise. Inactive items and items marked for deactivation do not count.


### PR visibility and access

Both PR resources seed policy `77333`. The first digit allows same, child, and
parent regions. Owner rights stay at 7. Peer, downline, and upline rights are 3,
which keeps execute rights and adds update rights. These rights apply to the
resource; they cannot depend on RFQ permissions. The shared PR edit rule adds
that check. A PR must be active and not closed, update must be allowed, and the
user must own the PR or have `RFQs:create`.

All lists and counts cover only rows loaded under PR read rights and server
region checks. All Open does not mean every region in the system. The PR region
source reads its `AccessRegion` code and uses the saving user's region as a
fallback. PR items have no region column and no region check of their own.

There are core access limits. The client denies updates across unrelated
designation branches (`relationIndex === -1`). A policy digit cannot change
that. Its owner slot also covers users with the same designation, rather than
checking the creator ID. The PR edit rule still checks the creator ID itself.
A sibling or unrelated region is outside policy 7. A blank user region or row
region has Universe access on the server. These rules have no RFQ-create bypass.
GAS row checks use regions; they do not enforce the client designation digits,
the PR owner/RFQ-create edit rule, or the non-owner Remarks check. PR read and
update resource rights are still needed. The Remarks rule is a frontend rule.

`ListViews`, `AccessPolicy`, and `AccessRegionSource` are protected sync columns.
A normal resource sync fills them only when blank. Existing non-blank values
need an admin update to use these seeds. The sheet also needs the Remarks
column. After metadata changes, refresh the app's sign-in data. Local code
changes alone do not change live sheets or saved access rules.

---

## 2. Core Entities & Data Architecture

| Entity | Role & Scope | Key State Column & Allowed Values |
|---|---|---|
| `Products` | Master product definitions with variant configuration | `Status` (`Active`, `Inactive`), `VariantTypes` (CSV) |
| `SKUs` | Individual inventory items / variants under a product | `ProductCode`, `Variant1`..`Variant5`, `Status` |
| `Suppliers` | Supplier profiles, currency, and contact info | `Status` (`Active`, `Inactive`) |
| `PurchaseRequisitions` | Internal purchase requests | `Progress` (`Open`, `Partially Quoted`, `Fully Quoted`, `Closed`, `Cancelled`) |
| `RFQs` | Request for Quotation and item lines sent to suppliers | `Progress` (`DRAFT`, `ASSIGNED`, `SENT`, `CLOSED`, `CANCELLED`) |
| `RFQItems` | Requested SKU and quantity lines for an RFQ | `RFQCode`, `SKU`, `Quantity`, `Allocations` |
| `SupplierQuotations` | Captured supplier pricing responses | `Progress` (`RECEIVED`, `VERIFIED`, `SELECTED`, `PO_GENERATED`, `CLOSED`, `REJECTED`, `CANCELLED`) |
| `PurchaseOrders` | Orders for one supplier and currency. Each can link to several procurements and quotes. | `ProcurementCodes`, `SupplierQuotationCodes`, `Requirements`, `InternalNotes`, `Progress` |
| `PurchaseOrderItems` | Ordered lines linked to their source quote items. | `SupplierQuotationItemCodes` (CSV), `SKU`, `SupplierItemCode`, `Quantity`, `Rate`, `TaxCode` |
| `POReceivings` | Delivery inspection and item settlement for a purchase order | `Progress` (`DRAFT`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`) |
| `POReceivingItems` | Accepted or rejected quantities for each order line | `Quantity`, `Type`, `Resolution`, `Progress`, `Comment` |
| `GoodsReceipts` | Finalized read-only Goods Receipt Notes (GRN) | `Status` (`Active`, `Inactive`) |
| `GoodsReceiptItems` | Final accepted quantities posted to stock | `AcceptedQty` |
| `StockMovements` | Transactional warehouse stock ledger | `ReferenceType` (`GRN`, `OutletRestock`, `DirectEntry`, `Adjustment`), `QtyChange` |
| `WarehouseStorages` | Live SKU balances per warehouse location | `WarehouseCode`, `StorageName`, `SKU`, `Quantity` |

---

## 3. Detailed Workflow Modules

### 3.1 Product Variant Management (`Products` & `SKUs`)
- **Variant Schema**: `Products.VariantTypes` holds a comma-separated list of variant attribute names (e.g. `Color, Size, Material`).
- **Dynamic SKU Mapping**: Position in CSV maps directly to `SKUs.Variant1` through `SKUs.Variant5`.
- **Composite Add/Edit UX**: Creating or editing a product dynamically generates variant input tables based on `VariantTypes`.

### 3.2 RFQ Supplier Dispatch & Quotations

The Goods Receipts, RFQ Suppliers, and Procurements index lists still await updates.

The RFQ Index shows `PRPending`, `PRUsers`, `RFQOverview`, and `SupplierResponse`. PR counts and user groups are hidden when the user lacks PR read access. The RFQ overview and supplier response sections show RFQ data. The Index context reads cached/store data directly. It does not force resource reloads on mount.

Add and Edit use a step form. `DRAFT` and `ASSIGNED` RFQs can be edited. `SENT` RFQs are locked.

- Step 1 has an optional PR helper when the user can read `PurchaseRequisitions`, plus merged `RFQItems` and `AqlInlineSkuPicker` SKU selection. The pending PR list follows FIFO order: `PRDate`, then `CreatedAt`, then `Code`. It stores requested items with PR allocations.
- Step 2 holds basic RFQ details, including `RequiredBy`. `DefaultQuotationSubmissionDays` defaults to `14`. There are no `RFQDate` or `Username` inputs.
- Step 3 (`CriteriaSelection.vue`) shows **Select Requirements** in catalogue order. Each row has an inline weight input from `0–10`.
- Step 4 and later requirement steps (`CriterionOptions.vue`) hold each selected requirement's options and points, or its scaled best-value order. Add also has optional supplier selection. The review step shows the RFQ before submit.
- Invalid weight or option-points inputs set `RequirementInputErrors`. These errors block `next` on that step and block `submit` across all steps. `back` clears errors for the current step.
- Draft updates in `refreshDraft` (`useRFQForm.js`) clear `reload`. Saves do not send trailing `$batch` reload `get` nodes. Form and view contexts use cache/TTL-aware `usePageRecord.reload()`.

RFQ View has `RFQHeader`, `Suppliers`, `Items`, `Requirements`, and `Workflow`. The header shows PR links only as clickable links when the user can read PRs. Otherwise, it shows plain codes.

The RFQ View `Suppliers` card is read-only. It has no checkboxes, status picker, or action buttons. It lists all `Status: Active` supplier rows on the RFQ, including `CANCELLED` rows. Each row shows the supplier name, country, status badge, and saved `SentDate`. Non-empty send, reply, and cancel comments appear below the supplier name. The not-sent banner appears only while assigned rows remain and the RFQ is not closed or cancelled.

The `RFQSuppliers` View shows `PageHeader`, `SupplierTimeline`, and `Requirements`. The requirements card is labelled "RFQ requirements".

`ManageSuppliers` is the single supplier action at `/operation/rfqs/{code}/manage-suppliers`. It is visible for `DRAFT`, `ASSIGNED`, and `SENT`. The page shows the RFQ summary and two supplier cards. For a `CLOSED` or `CANCELLED` RFQ, it shows a lock banner. Supplier changes are blocked, and the add card is hidden.

- **Assigned Suppliers** and **Add New Suppliers** use `<SectionDividerLabel>` headers outside the cards.
- **Assigned Suppliers** lists all active supplier rows, including `CANCELLED` rows. Each `ASSIGNED`, `SENT`, and `CANCELLED` row has an inline 3-state `q-btn-toggle`: `Assigned`, `Sent`, and `Cancelled`. `RESPONDED` rows stay locked. They show a status badge and the text "Locked — quotation recorded".
- Each row keeps its pending status in `PendingSupplierStatuses`. The save passes these choices as `statusByCode`, so one save can apply different changes to different rows. A required **Cancellation Reason** textarea appears when any row has a pending change to `CANCELLED`.
- Status changes and new supplier selection cannot be used together. Selecting new suppliers disables the row status toggles and shows a warning banner in **Assigned Suppliers**. Pending status changes disable `AqlInlineMasterPicker` and show a warning banner in **Add New Suppliers**.
- Moving back to `ASSIGNED` clears `SentDate` and all send, reply, and cancel stamps and comments. Moving to `SENT` keeps a saved `SentDate`, or uses today if blank. It saves new send stamps and clears reply and cancel stamps and comments. Cancellation saves the reason in `ProgressCancelledComment`.
- After status changes, active, non-cancelled rows set `RFQs.Progress`. Any `SENT` or `RESPONDED` row means `SENT`. Otherwise, any `ASSIGNED` row means `ASSIGNED`. No such rows means `DRAFT`.
- When at least one active, non-cancelled row remains and all are `SENT` or `RESPONDED`, the linked procurement can advance to `RFQ_SENT_TO_SUPPLIERS`. Its own state rules still apply. If the RFQ drops to `ASSIGNED` or `DRAFT`, a procurement at `RFQ_SENT_TO_SUPPLIERS` rolls back to `RFQ_GENERATED`.
- **Add New Suppliers** uses `AqlInlineMasterPicker`. It offers active master `Suppliers` with no active supplier row on this RFQ. Existing cancelled rows stay in the first card and are not offered here. **Assign Suppliers** adds `ASSIGNED` rows. It moves a `DRAFT` RFQ to `ASSIGNED`. On success it clears the new supplier selection and stays on the page.
- The sticky `FormActions` bar has **Back to RFQ**, which returns to RFQ View. It shows **Apply Status** when `PendingSupplierStatuses` has entries. This action is disabled if any pending `CANCELLED` change lacks a reason. Otherwise, it shows **Assign Suppliers** when new suppliers are available. This action is disabled until at least one new supplier is selected. Both save actions stay on the page and clear the controls on success. A failed save keeps the user's selections.

`Close` moves a `SENT` RFQ to `CLOSED`. `Closing Remarks` is optional and is saved with the close stamps. `Cancel` is available for `DRAFT`, `ASSIGNED`, and `SENT` RFQs. Active quotations or active, non-cancelled purchase orders block cancellation. Otherwise, a reason is required. Cancel reverses PR allocations, including `QuotedQuantity` and `RFQCodes`, and cancels the linked procurement with cancel stamps. It leaves `RFQSuppliers` rows untouched in their current `Progress` state. They stay read-only under the cancelled RFQ.

1. **Requisition**: Purchasing need is identified based on inventory stock-out risk. Requisitions use [AqlInlineSkuPicker.vue](file:///f:/AQL/FRONTENT/src/components/shared/AqlInlineSkuPicker.vue) for SKU selection.
2. **RFQ Dispatch**: RFQ items are sent to selected suppliers outside AQL. Users record which suppliers were sent the RFQ.
3. **Quotation Capture**: Enter the supplier quote and its raw requirement answers. See [the quote sheets](SHEET_PROCUREMENT_STRUCTURE.md#supplier-quotation-response-capture).

#### Supplier quotations

A supplier may send more than one quote for the same RFQ. An active supplier row can be `ASSIGNED`, `SENT`, or `RESPONDED` when a quote is entered. The first saved quote moves the supplier to `RESPONDED` and records who saved it and when. For a reply before sending was logged, the send comment says it was inferred and the unknown `SentDate` stays blank. The RFQ can move from `ASSIGNED` to `SENT`. If a supplier declines to quote, set the `RFQSuppliers` row to `CANCELLED` and save the reason in `ProgressCancelledComment`.

On Add, choose an active supplier. If you have RFQ read access, you can pick an assigned or sent RFQ.
With an RFQ, choose a supplier from that RFQ. Enter the quoted items and answer any requirements with
a weight above zero. You can clear the RFQ to enter a direct quote.

For a direct quote, leave RFQ blank and choose an active supplier from the supplier list. The supplier's
currency fills in when set. You can change it. Pick SKUs in **Quoted Items**. Each SKU gets one line.
Fill in the quantity, MOQ, net rate, and any other item details. Set the charges and check the total.
Step 2 goes straight to Review. Saving creates a linked procurement at `QUOTATIONS_RECEIVED` in
the same batch. The direct quote keeps its RFQ, requirement, and fulfillment fields blank.

Set the quote date and either **Validity Days** or **Valid Until Date**. The app saves **Valid Until Date**.
On Review, users with `SupplierQuotations:Verify` see **Mark as Verified**. It starts on for both linked
and direct quotes. You can add a verification comment. With the switch on, the quote saves as
`VERIFIED` with the user, time, and comment. With the switch off, or without that access, it saves
as `RECEIVED` and the verification fields stay blank.

You can edit an active `RECEIVED` quote. The saved RFQ and supplier stay fixed. On a direct quote,
add or remove SKUs in **Quoted Items**. Removing a saved line makes it inactive.

- **Partial Quoting** starts at No. Set it to Yes if the supplier allows the buyer to choose only some quoted items.
- **Quote Total** is where you edit Discount Amount, Tax Amount, Recoverable Tax, and extra charges.
- For RFQ-linked quotes, **Fulfillment** shows four chips for Item, Quantity, Delivery, and Quality. A check means Yes,
  a cross means No, and a warning means Partial or a missing value.
- **Summary** shows the read-only amounts and total. Recoverable Tax appears after Tax in Summary,
  Review, and the saved quote. The quote total uses the full Tax Amount.
- **Supplier Item Code** and **Tax Code** are optional. Enter them above Description on Add and Edit.
  Review, View, and Item Comparison hide both fields. A new line starts with the SKU's tax code
  if it has one. Clearing the code saves a blank. The tax code is for reference. Users still enter
  the quote discount, tax, recoverable tax, and extra charges by hand.
- **MOQ** is the minimum order quantity for a line. The form starts it at the quoted quantity and
  keeps the two in step until you set a different MOQ. MOQ must be a number of zero or more.
  If the quoted quantity is above zero, MOQ cannot be more than that quantity. The form shows
  the error under MOQ as you type. Fix it before you move on or submit.
- **Avoided** starts blank. In **Final Review**, you can leave out items from a selected quote
  when **Partial Quoting** is **Yes**. When you submit, items left out get `Avoided = 'Yes'`.
  Items you include keep a blank value. The quote view shows an **Avoided** badge on items left out.

The quote path runs from `RECEIVED` to `VERIFIED` to `SELECTED`. In the PO rebuild, each
ticked `SELECTED` quote moves to `PO_GENERATED` as soon as the PO is saved.

| Action | From | To | Input |
|---|---|---|---|
| Verify | `RECEIVED` | `VERIFIED` | Optional comment |
| Reject | `RECEIVED` or `VERIFIED` | `REJECTED` | Required comment |
| Cancel | `RECEIVED` | `CANCELLED` | Required comment |
| Select | `VERIFIED` | `SELECTED` | Confirm |
| Deselect | `SELECTED` | `VERIFIED` | Confirm |
| Close | `RECEIVED`, `VERIFIED`, or `SELECTED` | `CLOSED` | Optional comment |

**Select** and **Deselect** open a confirmation popup on the quote view. It shows the
supplier, currency, total, and quoted items. It also shows the RFQ code for a linked quote.

The schema has fields for the actor, time, and comment for Verified, Selected, Rejected, Cancelled, and Closed.
When you cancel a direct quote, the app also cancels its procurement if it can update the procurement
and no other active, non-cancelled quote or purchase order uses it.

#### Supplier Quotations Index

The overview shows **Pending Received**. Users with RFQ read access also see **Pending Supplier Replies**,
**Unquoted Items Yet**, **Short-Quantity Items**, and **RFQ Quotation Progress**. The expiry panel includes
direct quotes. It shows nearly expiring quotes, expired received quotes without a decision, and expired
quotes without a PO. A direct quote shows its own code and total in the list.

The list has 11 tabs in this order: Received, Verified, Selected, PO Generated, Expiring in 7 Days, Expired Without Decision, Done, All Fulfilled Quotes, Running Items, Unquoted Items, and Short Quantity Items. The first eight show quotes. Open a quote to see its items, totals, requirement answers, and workflow. The last three show item counts and quantities in rows that stay on the list when clicked. See [the list settings](UI_LIST_VIEWS_ITEMS.md#supplier-quotations-seed-settings).

#### Supplier Quotation Evaluation

Open **Supplier Quotation Evaluation** under **Purchase**, or go to
`/operation/supplier-quotations/evaluate`. You need read access. The page evaluates active
`VERIFIED` and `SELECTED` quotes for the chosen RFQ. Active `RECEIVED` quotes count as waiting
for verification and stay out of the evaluation.

1. **RFQ & Item Readiness.** Pick an RFQ. Active Quotations shows Pending, Verified, and Selected
   counts on one line, including zero counts. For each active RFQ line, check whether it has quotes,
   how many quotes it has, whether a quote meets the requested quantity, and whether a quote
   has quality marked `SAME` or `HIGH`.
   Best Price shows the lowest valid, non-negative unit rate in the company base currency across
   active verified and selected quotes for the item, even if the quote falls short on quantity
   or fails a fulfillment check. It shows `No rate` when there is no valid rate in the base currency.
   It shows the supplier name. When suppliers tie, it shows the first name and the number of other
   suppliers that tied, such as `Alpha, +2`.
   RFQ Suppliers lists supplier names and their RFQ reply status, including cancelled suppliers
   and any cancellation comment. For suppliers marked Responded, it also shows each linked quote's status.
2. **Quotation Evaluation & Selection.** Check exchange rates, weights, points, and answers by
   requirement. The ranked list starts with all active verified and selected quotes, including
   partial quotes. Each row shows the selection box and supplier name on the left and the score
   out of 100 on the right. The next line shows the Items, Qty, Delivery, and Quality flags.
   The last line shows Partial Quoting or Whole Quote and the quote status on the left, with the
   total in the company base currency on the right. Use the fulfillment checks to narrow the list.
   Pick the quotes to carry forward.
3. **Item Comparison.** Use the quote checkboxes to choose which quotes to keep. For quotes with
   `PartialQuoting` set to `Yes`, choose which items to include. Keep at least one item in each
   selected partial quote. Whole-quote selection includes every active quoted item and keeps
   `Avoided` blank. The remaining items list updates as you make choices. Pick an RFQ item to
   compare quoted quantity, MOQ, and the unit rate in the company base currency. A foreign quote
   also shows its original unit rate. Mark any unselected `VERIFIED` quotes you want to reject
   and enter a comment for each one. Unchecked quotes stay `VERIFIED`. Next requires an included
   item in each selected partial quote and a comment for every quote marked for rejection.
4. **Final Review.** Read the selected quotes and their included or avoided items. Review remaining
   RFQ items, quotes marked for rejection and their comments, quotes staying `VERIFIED`, and
   quotes returning to `VERIFIED`. Use Back to change a choice. Submit saves the quote and item
   changes together. A saved `SELECTED` quote you deselected goes back to `VERIFIED` and keeps
   its `ProgressVerifiedAt`, `ProgressVerifiedBy`, and `ProgressVerifiedComment` values.
   You can submit when there is a quote or item change to save.

Fixed answers earn the points set for their option. Scaled answers earn up to ten points. Only
quotes that meet both item and quantity needs set the best value and the range. When lower is
better, the usual score is ten times the best value divided by the quoted value. When higher is
better, the usual score is ten times the quoted value divided by the best value. If the lowest
value is negative or the best is zero, the app uses the range when there is one. Missing answers
earn zero. The final score is ten times the weighted average of the points.

Exchange rates start from `Currencies.ConversionFactor`. Rate, weight, and point changes are
kept in the browser for each RFQ. The sheet keeps the original quote amount and currency.

### 3.3 Purchase Order Module (`PurchaseOrders`)

These are the rules for the PO rebuild. See the [PO sheet setup](SHEET_PROCUREMENT_STRUCTURE.md#purchase-order)
for the fields and list seed.

#### Add an order

1. **Choose a supplier.** The supplier list shows all active suppliers. With quotation read access,
   suppliers with quotes ready to order come first. Pick a supplier. If the supplier has an active
   `SELECTED` quote with an accepted item, **Available Quotations** appears. An accepted item has an
   active or blank status and no `Avoided` mark. You can tick the quotes to use. The first quote sets the currency.
   All ticked quotes must have the same supplier and currency. See the combined items and set
   the ship-to warehouse, expected delivery date, and remarks. Leave the quotes unticked for a direct order.
   For a direct order, the currency starts with the supplier's currency or the company default.
   You can change it. The warehouse is required. When a quote has a linked RFQ, the form uses its
   warehouse as the starting choice. The first ticked quote with a Lead time of zero
   or more days fills in the expected delivery date and Delivery Days. The form rounds the
   lead time to a whole day and adds it to today. When you change your quote picks, the
   form updates both fields or clears them if no ticked quote has a valid Lead time.
   Pick a date from the calendar or enter the number of days from today to change the date.
   If your date differs from the last date filled in by the form, it stays when you change
   your quote picks. Clearing either box clears both. Step 1 shows
   field errors after you use the field or click **Next**. The order date starts as today
   and the user starts as the signed-in user.
2. **Check items and amounts.** For a direct order, pick SKUs in **Order Items**. Each SKU gets one line.
   Enter a quantity above zero and a rate of zero or more. You can set the supplier item code,
   tax code, description, and remarks. The tax code starts with the SKU's tax code when set.
   The **PO Financials** fields are open for direct orders.
   When you use quotes, accepted lines merge only when `SKU`, `Rate`, `TaxCode`,
   and `SupplierItemCode` all match. A merge adds their quantities and joins their source
   codes in `SupplierQuotationItemCodes` as CSV. Any difference keeps the lines apart.
   `Rate`, `SKU`, `UOM`, and `SupplierItemCode` are read-only. Users can change `Quantity`,
   `TaxCode`, `Description`, and `Remarks`. The tax code starts with the quote item's
   `TaxCode` or falls back to `SKU.TaxCode` when blank. Users can clear it. It is a link to
   `Taxes` for reference. A line subtotal is quantity times rate. Users can remove lines
   and must keep at least one active line.
3. **Check terms.** `PORequirements` picks terms from the same list used by `RFQRequirements`.
   The form starts with answers from the ticked quotes and terms from the linked RFQs.
   Users can pick several options for a fixed term and enter a number or note for a scaled term.
   An incomplete term shows an error when you click **Next**. Fix the term to clear its error.
   If you turn a term off and back on, its error stays hidden until you click **Next** again.
   The order saves the agreed terms in `Requirements` as JSON.
4. **Review and submit.** Check the **Order Details**, **Order Items**, and **Order Totals**
   cards. **Agreed Terms** appears when the order has terms. Users with
   `PurchaseOrders:Approve` see **Mark as Approved**. It starts on. With it on, the order
   saves as `APPROVED`, sets `ProgressApprovedAt` and `ProgressApprovedBy`, and appends any
   internal note to `InternalNotes`. With it off or without that access, the order saves as
   `CREATED`. If the order covers all remaining active items on a linked `SENT` RFQ, the
   review offers to close that RFQ if you have access to close it. Covered RFQs start
   ticked. Untick any RFQ you want to leave open, then click **Submit** to place the order.

In Step 2, the discount, tax, recoverable tax, and extra charges start with the sums from
the ticked quotes. Extra charges include freight, commission, handling, and other.
The order total is subtotal minus discount, plus tax and extra charges.

In Add and Edit, an order with one quote and matching lines, quantities, and amounts
shows just Order Items and the read-only Amount Summary. **PO Financials** appears when
the order uses more than one quote, a line is removed, a quantity changes, or an amount
differs from the quote totals. Turn on **Adjust Financials** to edit the amounts.

In Add, the switch starts off. Changing the quotes fills in their amounts and turns
the switch off. In Edit, it starts on when the saved amounts differ from the quote totals.
Turning the switch off hides the fields and keeps the amounts for the summary, review,
and save. Fields stay open if an amount needs fixing. Each amount must be zero or more.

Saving the PO moves each ticked `SELECTED` quote to `PO_GENERATED` right away.
Linked procurements move to `PO_ISSUED`.
A direct order creates its own linked procurement at `PO_ISSUED` in the same batch.

#### Edit and view an order

Only an active `CREATED` order can be edited. The supplier and linked quotes are fixed.
On a direct order, you can also change the currency, add or remove SKUs, and edit each
line's rate and supplier item code. Removing a saved line makes it inactive. The direct
order's Review and View omit the linked quotations row. Click **Save** on the
review step to keep the changes. The order view shows separate **Order Items** and
**Order Totals** cards. It also shows the order details, agreed terms and internal notes
when present, and the order timeline. Each item shows its supplier item code and tax
label when present.

The order timeline shows only steps with a saved time. It follows the order of the steps
even when the browser and server use different time zones. It shows Created, Internally
Approved, Sent to Supplier, Supplier Acknowledged, Confirmed by Supplier, Received,
Closed, and Cancelled in that order. Created shows the order's user name. If it is blank,
Created shows the audit user ID.

#### Order actions

Approve and Cancel open popup dialogs. Both use `kind: 'mutate'`. The plan uses these
dialogs in place of the `approve-order` and `cancel-order` pages.
Send to Supplier and Mark Acknowledged open confirmation popups showing the supplier,
currency, and each ordered item's name and quantity.

| Action | From | To | Input |
|---|---|---|---|
| Approve | `CREATED` | `APPROVED` | Optional internal note |
| Send to Supplier | `APPROVED` | `SENT` | Confirm |
| Mark Acknowledged | `SENT` | `ACKNOWLEDGED` | Confirm |
| Supplier Confirmed | `ACKNOWLEDGED` | `SUPPLIER_CONFIRMED` | Optional note |
| Close Order | `SUPPLIER_CONFIRMED` or `RECEIVED` | `CLOSED` | Optional closing remarks |
| Cancel Order | `CREATED`, `APPROVED`, `SENT`, or `ACKNOWLEDGED` | `CANCELLED` | Required cancellation reason and optional internal note |

Each internal note is added as `\n-- ${DateTime} By ${Name}--\n${NewNote}`.
Skip the first newline when the log is blank. Only the team sees these notes.
Supplier documents leave them out.

Cancel opens right away and uses receiving and linked records already loaded in the app.
An active `POReceivings` row with any progress other than `CANCELLED` blocks cancellation.
When a PO is cancelled:

- Linked `PO_GENERATED` quotes go back to `SELECTED`. Their verification and selection stamps stay.
- Linked `RFQSuppliers` rows stay at `RESPONDED`.
- Linked `CLOSED` RFQs reopen as `SENT`.
- Linked procurements go from `PO_ISSUED` back to `QUOTATIONS_RECEIVED` when no other active
  PO with progress other than `CANCELLED` links to them.
- For a direct PO, the linked procurement is cancelled with the order's reason if no other active,
  non-cancelled PO, supplier quote, or RFQ uses it.

The RFQ cancel check uses the PO's `ProcurementCodes` and `SupplierQuotationCodes` CSV links.
Receiving can start on an active order at `APPROVED`, `SENT`, `ACKNOWLEDGED`, or
`SUPPLIER_CONFIRMED`. Saving or confirming a receiving infers supplier confirmation
for an order still at one of the first three steps. The order records who confirmed it,
when, and which receiving prompted the change.

Confirming a receiving moves the order to `RECEIVED` once the confirmed accepted quantity
covers every active order line. A partial delivery leaves it at `SUPPLIER_CONFIRMED`.
If a later cancellation drops a line below the ordered amount, the order goes back to
`SUPPLIER_CONFIRMED` and clears its received date and user.

#### Order index

- **Quotation Coverage** (`QuotationCoverage`) shows Ready to Order for active `SELECTED`
  quotes, Unordered Items for accepted quote lines missing from active open POs, and Qty
  Discrepancy for active open PO lines where the ordered and quoted amounts differ.
- **Delivery & Spend** (`DeliveryWatch`) shows orders due within seven days, including
  overdue orders. It also shows the value of all active open orders in the base currency.
- **Order Pipeline** (`OrderPipeline`) shows Created, Internally Approved, Sent to Supplier,
  Supplier Acknowledged, Confirmed by Supplier, and Received.

Open means active and in one of the six states from `CREATED` through `RECEIVED`. The
coverage checks track `SELECTED` quotes and active open POs. They leave out `CLOSED` and
`CANCELLED` POs.

| View key | Rows |
|---|---|
| `OpenOrders` | All active open orders. This is the default. |
| `PendingApproval` | Active `CREATED` orders for users with approve or cancel access. |
| `ReadyToSend` | Active `APPROVED` orders for users with send or cancel access. |
| `AwaitingItems` | Active `SENT`, `ACKNOWLEDGED`, and `SUPPLIER_CONFIRMED` orders. |
| `DueIn7Days` | Active open orders due within seven days or overdue. Shows a due or overdue label and color. |
| `Done` | Active `CLOSED` and `CANCELLED` orders, newest settled first. Shows progress, who settled the order, when, and the comment. |
| `UnorderedItems` | Read-only alert for accepted quote lines missing from active open POs. Shows the quoted quantity. |
| `QtyDiscrepancy` | Read-only alert for active open PO lines with different ordered and quoted quantities. Shows ordered / quoted quantity with the unit. |

All eight views turn off row actions. See [Purchase Orders seed settings](UI_LIST_VIEWS_ITEMS.md#purchase-orders-seed-settings).

### 3.4 PO Receiving & Quality Inspection (`POReceivings`)

Open Add and select the purchase order. The order supplies the supplier, warehouse,
and linked procurements. The receiving date starts at today. You can add a supplier
reference and remarks. On Edit, the order stays fixed. Only active drafts can be edited.

You can log several deliveries for one order. On Add, Step 2 fills **Accepted**
with the remaining quantity for each order line. The order balance is the ordered
quantity minus the accepted quantity on active, non-cancelled receivings. On Edit,
the balance leaves out the draft you are working on.

The caption under each SKU label updates as you change **Accepted**. It shows
**Remaining**, or **Excess** if you accept more than the balance. Accepted items go
to stock. **+ Add Rejection** stays visible on each line so you can add more rows.
Enter a quantity and reason for each rejection. Choose **Return**, **Dispose**, or
**No Action**. Save at least one positive quantity. Lines with no entry stay off
the saved inspection.

Review the items before saving. Users with Confirm access can leave **Mark as
Confirmed** on. They can also confirm a saved draft from its view. Confirmation
records the user, time, and any comment. Rejected items marked **No Action** finish
at confirmation. If all lines finish then, the receiving also finishes. Other
confirmed receivings are ready for item settlement.

Saving or confirming moves linked procurements from `PO_ISSUED` to
`GOODS_RECEIVING`. A draft or confirmed receiving can be cancelled with a reason.
Any item that has started or finished settlement blocks cancellation.
Cancelling marks the active items cancelled. If no other active,
non-cancelled receiving uses a linked procurement, it goes back to `PO_ISSUED`.

#### Settle receiving items

Open **Settle Receiving Items** from the menu and pick a receiving, or use **Settle
Items** from the receiving view. The view action opens the same page with that
receiving selected. It lists the active items in one list.

The first tick locks the list to that item's type, resolution, and progress.
Clear the ticks to choose a new set. Finished items and items with no permitted
action stay read-only. When only one action applies, the page chooses it for you.
You can add a settlement comment before applying the action.

| Item action | Available for | Result |
|---|---|---|
| Mark GRN Generated | Accepted, Stock, Pending | In Progress |
| Mark Stocked | Accepted, Stock, Pending or In Progress | Completed |
| Mark Returned | Rejected, Return, Pending | Completed |
| Mark Disposed | Rejected, Dispose, Pending | Completed |

Settlement records the new state, time, user, and any settlement comment on each
selected line. The original inspection comment is kept. The same batch updates
the receiving to **In Progress** when work has started, or **Completed** when all
active lines are complete. The page clears the ticks and stays on the receiving.

The receiving index shows incoming deliveries, inspections and settlements that
need work, and progress counts. Its tabs are **Open Receivings**, **Drafts**,
**Pending Settlement**, **Done**, **Pending PO Items**, **Awaiting GRN**,
**Awaiting Stock**, and **Pending Returns**. **Pending Settlement** opens the
settlement page. The last four tabs show read-only item rows.

### 3.5 Goods Receipt Note Generation (`GoodsReceipts`)
1. **Receiving handoff**: Confirmed or in-progress receivings can supply accepted stock items for a goods receipt. **Mark GRN Generated** on the settlement page records item progress.
2. **Procurement State Transition**: The current GRN path moves the linked procurement to `GRN_GENERATED`.
3. **Invalidation Protection**: Inactivating a GRN (`Status = Inactive`) rolls the receiving record back to `CONFIRMED` and returns procurement status to `GOODS_RECEIVING`.

### 3.6 Warehouse Stock Posting (`StockMovements` & `WarehouseStorages`)
1. **GRN Stock Entry**: Eligible finalized GRNs are posted to warehouse stock from `/operation/stock-movements/grn-entry`.
2. **Stock Movements Ledger**: Creates positive `StockMovements.QtyChange` rows with `ReferenceType = GRN` and `ReferenceCode = GoodsReceipts.Code`.
3. **Balance Update**: The backend post-write hook updates `WarehouseStorages` in real time, making stock immediately available for outlet refill allocations.
4. **Direct Stock Entry**: For manual corrections or initial stock intake, the direct stock register allows authenticated stock adjustments with audit logging.

---

## 4. Architectural Boundaries

- **Backend Hook Enforcement**: Stock posting, GRN generation, and status cascades are strictly governed by backend post-write hooks (`GAS/resourceApi.gs`).
- **Frontend Layering**: Adheres to `Documents/CORE_ARCHITECTURE_RULES.md`; multi-record writes execute via atomic batch requests without manual client-side cache duplication.

---

## Maintenance Rule
Update this document whenever procurement approval rules, receiving inspection contracts, or warehouse inventory posting logic change.

---

## Purchases (Direct Purchase) Workflow

A Direct Purchase lets you buy items without a Purchase Requisition, RFQ, or Purchase Order.

### Lifecycle
- **`DRAFT`**: New purchase. You can edit it or cancel it.
- **`CONFIRMED`**: Purchase is locked. You can now post stock and record payments.
- **`COMPLETED`**: All items are stocked (`StockStatus = STOCKED`) and all money is paid (`PaymentStatus = PAID`).
- **`CANCELLED`**: Purchase is cancelled.

### Two Independent Channels

The app works out these values from the current rows.

- `TotalAmount` is the taxable amount plus tax and extra charges, less the purchase discount.
  Line discounts are already part of the taxable amount. The total is rounded to two places and has a floor of zero.
- `PaidAmount` is the sum of active `PurchasePayments` amounts.
- `StockStatus` compares bought and stocked quantities from active `PurchaseItems`.
  It moves from `PENDING` to `PARTIAL` to `STOCKED`.
- `PaymentStatus` uses the total, the amount paid, and the saved `RoundOffAmount`.
  It moves from `UNPAID` to `PARTIAL` to `PAID`.

When a confirmed purchase reaches `STOCKED` and `PAID`, it moves to `COMPLETED`.
The purchase header hides both status rows after cancellation.

### Walk-In Supplier Rule (Cash-Only Gate)
- If you pick a master supplier (`SupplierCode`), you can pay later (credit is allowed).
- Leave `SupplierCode` blank and enter a walk-in `SupplierName` for a cash purchase. To confirm it, pay the full amount within the round-off limit.
- To record a payment during Create Purchase, you need `Purchases:RecordPayment` and `PurchasePayments:create`. If you lack either, save the walk-in purchase as a draft.
- On the Confirmation step, the payment amount follows the purchase total until you edit it. Turning payment off and back on uses the current total again.
- To post stock during Create Purchase, you need `Purchases:PostStock` and `StockMovements:create`.

### Stock Posting (`PostStock`)
- `WarehouseCode` is optional on the purchase header. If it was blank, `PostStock` asks you to pick a warehouse.
- Each item shows `Remaining = Quantity - StockedQuantity`. You cannot post more than `Remaining`.
- The unit shown for each item comes from the matching `SKUs` row.
- Each item has a `StorageName` (default `_default`).
- Posting stock creates `StockMovements` rows (`ReferenceType = 'Purchase'`) and updates `WarehouseStorages`.

### Configurable Round-Off
- Round-off tolerance is `Currencies.RoundingInterval * PaymentRoundOffMultiplier` (from `Purchases` resource settings; `0` turns round-off off).
- If `TotalPaid - TotalAmount` is positive and within tolerance, it sets `RoundOffAmount` and marks the purchase `PAID`.
- If `TotalPaid - TotalAmount` is above tolerance, the payment is blocked.
- If `TotalPaid - TotalAmount` is negative and within tolerance, you can turn on **"Close payment with Round Off"** to mark the purchase `PAID`.

### Manage Payments (`RecordPayment`)
- The Purchase View shows payment history. Open **Manage Payments** to record a new payment or cancel an active one.
- The action is for active `CONFIRMED` and `COMPLETED` purchases and requires `Purchases:RecordPayment`.
- To record a new payment, the purchase must be `CONFIRMED` with money still due. You also need `PurchasePayments:create`.
- The page shows both active and cancelled payments. To cancel an active payment, you also need `PurchasePayments:Void`.
- Cancelling marks the payment `Inactive` and resets `RoundOffAmount` to `0`.
  If payment is now due, a completed purchase returns to `CONFIRMED`. The payment form uses the new balance if you can record a payment.

### Force Cancel (`ForceCancel`)
- `Cancel` (popup) works only on `DRAFT` purchases.
- `ForceCancel` (dedicated page) works on `CONFIRMED` and `COMPLETED` purchases.
- Turn on **Confirm cancellation** to show the required cancellation comment.
- If any items were stocked, the page loads their stock movements before you can submit. Purchases with no stocked items skip this step.
- On submit, it reverses prior `StockMovements` (`ReferenceType = 'PurchaseCancel'`), marks all active payments `Inactive`,
  marks all active items `CANCELLED`, resets `RoundOffAmount` to `0`, and sets the purchase to `CANCELLED`.
