# AQL Sales Sheet Plan

Status: first-pass design for review. This file does not create sheets, change GAS, or enable Sales for any tenant.

## Scope and conventions

The Sales menu has four entries, in this order: **Sales Quotations**, **Sales Orders**, **Sales Invoices**, and **Customer Collections**. Incoming requests, fulfilments, returns, credit notes and allocations are linked data behind those entries, not separate menu entries. Quotation and order steps may be skipped in supported flows. Existing outlet consignment remains separate.

Headers below are in order. **Audit** expands, at the listed position, to `CreatedAt, UpdatedAt, Revision, CreatedBy, UpdatedBy`, matching `setup_getOperationSchemas()`. `Code` is generated, immutable and unique within its resource and tenant. All links use `Code`, never row number, name, SKU alone, or an external document number. `Status` defaults to `Active`; child rows removed from a draft may be marked `Inactive`. `Progress` is the business state, separate from `Status`. `AccessRegion` is set on headers where regional access applies; child operations must enforce access to their parent. Reuse AQL session, permission and audit behavior.

Unless noted below, headers ending in `Code`, `Number` or `Reference` are text (preserve leading zeros); `Date` fields are dates, `At` timestamps, quantities and amounts decimal numbers, comments and addresses text, and currencies existing AQL currency codes. `SKU`, `UOM`, warehouse, storage, tax and price list reuse existing masters. Stock-bearing lines require a valid SKU; quantities must be positive except adjustment fields and counters that may be zero. Financial totals are calculated by the posting action and saved as snapshots; pending quantities and balances are derived from active, posted source records. `CustomerCode` means a customer master identifier, not an assumption that an independent Customers master already exists; confirm master mapping before implementation. Walk-in invoices can use a tenant-approved walk-in customer or a billing name without a master, if enabled.

## 1. Sales Quotations

| Sheet | Columns, in order | Required fields and rules |
| --- | --- | --- |
| SalesRequests | Code, CustomerCode, ReceivedDate, Channel, CustomerRFQNumber, ReplyDueDate, RequiredDeliveryDate, RequestedDeliveryTerms, RequestedPaymentTerms, AttachmentLink, AssignedTo, Remarks, Progress, Status, AccessRegion, Audit | Require customer and received date. Channel identifies RFQ, email, phone, or other intake; an external RFQ number is optional and is not unique across customers. Default progress RECEIVED. Keep CLOSED and CANCELLED distinct. |
| SalesRequestItems | Code, SalesRequestCode, SKU, UOM, Description, RequestedSpecification, RequestedQuantity, Status, Audit | Require parent, quantity and either SKU or a description when the requested item is not yet matched to a SKU. Require UOM before comparing or converting quantity. |
| SalesQuotations | Code, SalesRequestCode, CustomerCode, Date, ValidUntilDate, Currency, PriceListCode, PromisedDeliveryDate, DeliveryTerms, PaymentTerms, Subtotal, DiscountAmount, TaxableAmount, TaxAmount, ExtraCharges, TotalAmount, SupersedesQuotationCode, ApprovalStatus, SentAt, AcceptedAt, Remarks, Progress, Status, AccessRegion, Audit | Require customer, date and currency. Request link optional. Default DRAFT; separate approval status from sent/accepted state. A sent quote is a snapshot. Revise by issuing a new version linked to its predecessor; keep prior versions. Distinguish alternative offers from revisions. |
| SalesQuotationItems | Code, SalesQuotationCode, SalesRequestItemCode, SKU, UOM, Description, OfferedSpecification, Quantity, Rate, DiscountAmount, TaxCode, TaxRate, TaxableAmount, TaxAmount, LineTotal, DeviationNote, Status, Audit | Require quote, SKU, UOM, quantity and rate. Linked request line must belong to the quote's request. Zero rate is allowed only if tenant rules permit it. |

`Review Quotation` compares request and offer quantities, specifications, delivery dates and commercial terms. Show deviations and configured discount or margin approval thresholds; do not rank seller offers with procurement-style scoring. Internal review values must not be printed on customer documents. Count coverage once across revisions and mutually exclusive alternatives; track the accepted offer separately. Index lists: Incoming Requests, Due to Quote, Partially Quoted, Pending Approval, Awaiting Customer, Accepted.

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
- **Quotation groundwork committed:** GAS sheet definitions and resource metadata for the four quotation-related sheets; the first Index KPI section; and line-level quantity tracking. The focused schema and tracking tests passed. Sales is not enabled; the full PWA build was not verified.
- **Not complete:** Customer master mapping, Quotation forms and review actions, end-to-end tenant testing, and implementation of Orders, Invoices, and Collections.
- Implementation is paused at this point. No PR, merge, or tenant deployment.

## Implementation checklist (after plan review; no PR until requested)

1. Confirm the customer master, access region/permissions, numbering series, posting/reversal rules and tenant toggles before implementing.
2. Register the sheet names in `GAS/Constants.gs`; add ordered headers, types/formats and defaults in `GAS/setupOperationSheets.gs`; seed `GAS/syncAppResources.gs` with required/default/unique settings, parent resources, relations, action access and only four menu entries. Use the existing AQL code configuration.
3. Ensure setup can be rerun on a test tenant without clearing existing data or resetting document sequences. Do not run it against a live tenant as part of a documentation change.
4. Exercise direct sale retry, split shipments, rejected delivery, partial invoice, return/credit, one receipt across multiple invoices, and voids. Compare each KPI to its underlying rows.
