# AQL Sales Sheet Plan

Status: first-pass design for review. This file does not create sheets, change GAS, or enable Sales for any tenant.

## Scope and conventions

The Sales menu has four entries, in this order: **Sales Quotations**, **Sales Orders**, **Sales Invoices**, and **Customer Collections**. Incoming requests are the opening stage of Sales Quotations. Fulfilments, returns, credit notes and allocations are linked data behind the four entries, not separate menu entries. Quotation and order steps may be skipped in supported flows. Existing outlet consignment remains separate.

Headers below are in order. **Audit** expands, at the listed position, to `CreatedAt, UpdatedAt, Revision, CreatedBy, UpdatedBy`, matching `setup_getOperationSchemas()`. `Code` is generated, immutable and unique within its resource and tenant. All links use `Code`, never row number, name, SKU alone, or an external document number. `Status` defaults to `Active`; child rows removed from a draft may be marked `Inactive`. `Progress` is the business state, separate from `Status`. `AccessRegion` is set on headers where regional access applies; child operations must enforce access to their parent. Reuse AQL session, permission and audit behavior.

Unless noted below, headers ending in `Code`, `Number` or `Reference` are text (preserve leading zeros); `Date` fields are dates, `At` timestamps, quantities and amounts decimal numbers, comments and addresses text, and currencies existing AQL currency codes. `SKU`, `UOM`, warehouse, storage, tax and price list reuse existing masters. Stock-bearing lines require a valid SKU; quantities must be positive except adjustment fields and counters that may be zero. Financial totals are calculated by the posting action and saved as snapshots; pending quantities and balances are derived from active, posted source records. `CustomerCode` means a customer master identifier, not an assumption that an independent Customers master already exists; confirm master mapping before implementation. Walk-in invoices can use a tenant-approved walk-in customer or a billing name without a master, if enabled.

## 1. Sales Quotations

**Locked design.** Use only `SalesQuotations` and `SalesQuotationItems`. A request is the first stage of a quotation, not a separate resource, sheet, row type, or ID. New quotation headers use the `SQUT` code prefix. A quotation keeps its `SQUT` code while it moves from request entry through preparation and issue. Do not create a second header on issue.

| Sheet | Columns, in order | Required fields and rules |
| --- | --- | --- |
| SalesQuotations | Code, CustomerCode, ReceivedDate, Channel, CustomerRFQNumber, ReplyDueDate, AttachmentLink, AssignedTo, RequestRemarks, DuplicatedFromQuotationCode, RequirementFulfillments, QuoteDate, ValidUntilDate, Currency, PriceListCode, Subtotal, DiscountAmount, TaxableAmount, TaxAmount, ExtraCharges, TotalAmount, OfferRemarks, ApprovalStatus, IssuedAt, AcceptedAt, Progress, Status, AccessRegion, Audit | Require the customer and received date at intake. External RFQ number and attachment are optional. Currency and applicable offer terms are required before issue, not before request entry. Use the duplication reference only for history; it is not a request ID and does not make the original quote invalid. |
| SalesQuotationItems | Code, SalesQuotationCode, RequestedSKU, RequestedUOM, RequestedDescription, RequestedSpecification, RequestedQuantity, QuotedSKU, QuotedUOM, OfferedDescription, OfferedSpecification, QuotedQuantity, Rate, DiscountAmount, TaxCode, TaxRate, TaxableAmount, TaxAmount, LineTotal, DeviationNote, Status, Audit | Every line has its own code and belongs to one quotation. A requested line needs a positive requested quantity and a requested SKU or description. A positive quoted quantity needs a quoted SKU, UOM and valid rate under the tenant's rules. Store the requested and offered sides separately even if they match. Do not require offer fields when saving the request. |

### Quotation actions and item rules

1. **New Quotation:** Generate a new `SQUT` code and start at `REQUESTED`. Record the customer, request information, requested items and requested criteria. Do not create a separate request row.
2. **Prepare Quotation:** Work on that same record. Tick the lines to offer and enter quoted quantities, rates, discounts and applicable taxes. Leave unticked request lines visible internally. Blank quoted quantity means not decided in draft; an explicit zero means not offered. An extra offer-only item is a new row with zero requested quantity and a positive quoted quantity. A substitution must not overwrite the originally requested SKU, UOM or specification. Compare quantities only in compatible units; flag alternate items/units instead of treating them as exact coverage.
3. **Review & Issue:** Show requested vs offered items and criteria, including gaps and deviations. Highlight unanswered criteria; require an explicit response or `Not Offered` for each requested criterion before issue. Apply tenant approval rules where configured, without copying Procurement scoring. Customer-facing quote output includes only positively quoted item lines and applicable customer-facing terms, never internal approval, margin or review notes. On issue, freeze the content and preserve the document under the same `SQUT` code. Do not edit an issued quote's request or offer content in place.
4. **Duplicate Request:** Make this a dedicated action. Create a new header with a fresh `SQUT` code and fresh item codes, set `DuplicatedFromQuotationCode` to the source and start again at `REQUESTED`. Copy `CustomerCode`, the request-side details and requested lines, quantities, specifications and criteria only. Record a fresh intake date and new audit fields. Do not copy offer-only rows, tick selections, quoted quantities, quoted SKUs or specs, rates, discounts, tax or totals, offered criteria or response notes, approval state, issue/acceptance dates or audit history. The new request can add or remove lines before preparing its own offer. The source quote stays unchanged; duplication does not cancel or supersede it automatically.
5. **Sales Order handoff:** Order lines link to the exact accepted `SalesQuotationItemCode` and use its quoted side, not its requested quantities. Exclude zero/blank quoted quantities and validate remaining accepted quantity to prevent ordering the same units again. A duplicate is a separate quotation, not an additional count of the originals' requested volume; avoid summing copied request quantities as new demand in cross-quote reporting.

### Requirement fulfilments: one header JSON column

`RequirementFulfillments` is JSON text on `SalesQuotations`. Key each row by the stable requirement code from the existing `PROCUREMENT_REQUIREMENTS` catalogue. Reuse the catalogue's criterion labels, fixed options and numeric answer types rather than creating a parallel Sales list. Purchase selects its available criteria with the `RFQRequirements` settings in `GAS/syncAppResources.gs`; Sales must be able to reuse the catalogue without requiring permission to read Purchase RFQs. Keep each saved quote's definitions/options as a snapshot so catalogue changes do not change historical request/offer displays. Buyer weights and scoring are not required on Sales.

For each criterion, keep the criterion definition/options snapshot, `requested` value and `offered` response separately. The offered response has an explicit state (unanswered, offered, not offered), a typed value when applicable and a response note where needed. Example: Lead time is requested as 7 days; the offer is 10 days with a note. A number such as zero is a value, not the same as unanswered. For criteria represented in this JSON, use the same source on the form, review and document; do not maintain competing editable values in another column.

- **Request entry:** Select the criteria the customer actually requested, and enter the requested value or terms.
- **Prepare Quotation:** One row per criterion. Show **Requested** read-only and **Our Offer** editable, with catalogue option or numeric controls as appropriate. Provide **Match Request**, or **Not Offered** with a note. Update only the offered side here.
- **Review & Issue:** Show requested vs offered side by side. Mark deviations and unanswered rows; lock both sides as an issued snapshot.
- **Duplicate Request:** Copy definitions/options and requested values only. Clear offered values, response states and response notes.

Index lists: Incoming Requests, Due to Quote, Partially Quoted, Pending Approval, Awaiting Customer, Accepted. A request-stage entry appears in the Quotations index under its own `SQUT` code; there is no request resource or menu item.

## 2. Sales Orders

| Sheet | Columns, in order | Required fields and rules |
| --- | --- | --- |
| SalesOrders | Code, CustomerCode, CustomerPONumber, Date, ExpectedDeliveryDate, Currency, DeliveryAddress, DeliveryTerms, PaymentTerms, Remarks, Progress, Status, AccessRegion, Audit | Require customer, date and currency. Customer PO optional; no quote required. Default DRAFT. Approve/confirm before fulfilment. |
| SalesOrderItems | Code, SalesOrderCode, SalesQuotationItemCode, SKU, UOM, Description, OrderedQuantity, Rate, DiscountAmount, TaxCode, Status, Audit | Require parent, SKU, UOM, ordered quantity and rate. Quotation link optional; linked line must belong to an accepted offer for the same customer. Separate row codes for repeated SKUs. |
| SalesFulfillments | Code, SalesOrderCode, WarehouseCode, Date, DispatchDate, DeliveryDate, DeliveryNoteNumber, Remarks, Progress, Status, AccessRegion, Audit | Require order, warehouse and date. A partial shipment gets its own record. Generate a delivery note from this record. |
| SalesFulfillmentItems | Code, SalesFulfillmentCode, SalesOrderItemCode, StorageName, DispatchedQuantity, AcceptedQuantity, RejectedQuantity, RejectionReason, RejectionDisposition, Status, Audit | Require fulfilment, order line, storage and dispatched quantity. Initially accepted and rejected are zero. Accepted plus rejected cannot exceed dispatched. Require a reason for rejection; record disposition explicitly. Split rows by source storage when needed. |

Dispatch posts a warehouse stock-out once. Delivery confirmation records the accepted/rejected split without posting another stock-out. Post a reversal only for units physically put back into warehouse stock. A rejected unit must be resolved as reship, close/cancel balance, or another allowed disposition; it is not silently counted as delivered. Order views distinguish never dispatched, in transit/unresolved, accepted, rejected awaiting decision and accepted pending invoice. Index lists: Awaiting Approval, Ready to Dispatch, Partially Fulfilled, Delivery Follow-up, Rejections Pending.

## 3. Sales Invoices

| Sheet | Columns, in order | Required fields and rules |
| --- | --- | --- |
| SalesInvoices | Code, InvoiceNumber, SaleType, CustomerCode, BillingName, BillingAddress, BillingTaxReference, Date, DueDate, Currency, Subtotal, DiscountAmount, TaxableAmount, TaxAmount, ExtraCharges, TotalAmount, IssuedAt, Remarks, Progress, Status, AccessRegion, Audit | Require date, currency and a billing identity. SaleType is ORDER or DIRECT. Assign invoice number at issuance, unique within the tenant's configured invoice series. Snapshot billing details on issue. Default DRAFT. |
| SalesInvoiceItems | Code, SalesInvoiceCode, SalesFulfillmentItemCode, SKU, UOM, Description, Quantity, Rate, DiscountAmount, TaxCode, TaxRate, TaxableAmount, TaxAmount, LineTotal, WarehouseCode, StorageName, Status, Audit | Require parent, SKU, UOM, quantity and rate. ORDER requires a fulfilment item and may bill only its unbilled accepted quantity. DIRECT has no fulfilment link and requires warehouse/storage for stock-bearing items; split rows by storage when needed. |
| SalesReturns | Code, SalesInvoiceCode, Date, Reason, Remarks, Progress, Status, AccessRegion, Audit | Require invoice, date and reason. Return record does not itself issue a credit. |
| SalesReturnItems | Code, SalesReturnCode, SalesInvoiceItemCode, Quantity, WarehouseCode, StorageName, Disposition, Status, Audit | Require parent, original invoice line and quantity. Sum of active posted returns cannot exceed original billed quantity. Warehouse and storage required for restock disposition. |
| SalesCreditNotes | Code, CreditNoteNumber, SalesInvoiceCode, SalesReturnCode, Date, Currency, Reason, TaxableAmount, TaxAmount, TotalAmount, IssuedAt, Progress, Status, AccessRegion, Audit | Require invoice, date, currency and reason. Return link is optional for price-only corrections. Number on issue; the same return cannot be credited twice for the same quantity/value. |
| SalesCreditNoteItems | Code, SalesCreditNoteCode, SalesInvoiceItemCode, SalesReturnItemCode, Quantity, TaxCode, TaxRate, TaxableAmount, TaxAmount, TotalAmount, Status, Audit | Require parent, original invoice line and monetary amounts. Link return item where applicable. Amount-only correction must not create stock. Validate against remaining creditable value. |

ORDER invoices never repost warehouse stock for goods dispatched through fulfilment. DIRECT issues the invoice and posts stock-out once; it may also record and allocate a collection in the same cashier action. For direct sale stock, movement rows need an unambiguous invoice-line reference; use a registered reference/business type and existing movement hooks rather than writing balances directly. Draft direct sale does not post anything. Server must validate the batch and use an idempotency key so a retry cannot post duplicate invoices, movements or collections; verify the AQL batch behavior before promising atomic posting. Issued invoice corrections use explicit credit/reversal actions, not silent edits. Index lists: Drafts, Ready to Bill (from fulfilments), Outstanding, Overdue, Returns Pending, Credits Pending.

## 4. Customer Collections

| Sheet | Columns, in order | Required fields and rules |
| --- | --- | --- |
| SalesCollections | Code, ReceiptNumber, CustomerCode, ReceivedDate, PaymentMethod, Currency, Amount, TransactionReference, ReceivedBy, Remarks, Progress, Status, AccessRegion, Audit | Require received date, method, currency and positive amount. Require a customer for allocations across invoices; walk-in direct sale may be restricted to its originating invoice. Receipt number is assigned on posting and unique within the configured series. |
| SalesCollectionAllocations | Code, SalesCollectionCode, SalesInvoiceCode, AllocatedAmount, Status, Audit | Require collection, invoice and positive amount. Both must match customer and currency unless a future explicit conversion feature is added. Allocations cannot exceed collection amount or invoice balance. Multiple invoices per collection and multiple collections per invoice are supported. |

Only posted collections and allocations count toward settlement. Compute unallocated cash from the receipt minus posted allocations and invoice balance from issued amount minus posted credits and posted active allocations. Voids reverse their linked allocations; never erase the receipt record. If a credit would create an overpaid invoice, route the excess for explicit handling instead of silently losing it. Index lists: Drafts, Pending Approval if enabled, Unallocated, Allocated, Voided. Customer document label: Payment Receipt.

## Branch status

- **Plan written:** Sales Quotations, Sales Orders, Sales Invoices, and Customer Collections are the four main resources. This document records the proposed sheets, column order, links, and validations for each.
- **Earlier quotation groundwork remains unchanged:** The branch contains prior GAS schema/metadata and an Index prototype for the previous four-sheet design. Their focused tests passed at that point, not against the locked two-sheet design. The code must be reconciled to this plan in a later implementation step. Sales is not enabled; the full PWA build was not verified.
- **Not complete:** Reconcile the earlier Quotation code with the locked two-sheet design, confirm customer master mapping, implement the Quotation forms and actions, test end to end on a tenant, and implement Orders, Invoices, and Collections.
- Implementation is paused at this point. No PR, merge, or tenant deployment.

## Implementation checklist (after plan review; no PR until requested)

1. Confirm the customer master, access region/permissions, numbering series, posting/reversal rules and tenant toggles before implementing.
2. Register the sheet names in `GAS/Constants.gs`; add ordered headers, types/formats and defaults in `GAS/setupOperationSheets.gs`; seed `GAS/syncAppResources.gs` with required/default/unique settings, parent resources, relations, action access and only four menu entries. Use the existing AQL code configuration.
3. Ensure setup can be rerun on a test tenant without clearing existing data or resetting document sequences. Do not run it against a live tenant as part of a documentation change.
4. Exercise direct sale retry, split shipments, rejected delivery, partial invoice, return/credit, one receipt across multiple invoices, and voids. Compare each KPI to its underlying rows.
