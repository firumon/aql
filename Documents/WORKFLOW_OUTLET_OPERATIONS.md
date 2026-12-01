# 🏪 Outlet Operations Workflow

## Purpose
This document is the canonical business and software workflow specification for all customer-facing commercial operations in AQL. It details the real-world operating model and the technical lifecycles across retail stores, sales visits, restock refills, deliveries, invoicing, and payment collections.

---

## 1. Commercial Heartbeat & Operating Loop

The core commercial heartbeat of the UAE distribution business revolves around a continuous 5-step operational cycle:

```mermaid
graph TD
    A[1. Outlets & Store Setup] --> B[2. Periodic Sales Visits & Audits]
    B --> C[3. Refill Request & Stock Allocation]
    C --> D[4. Driver Delivery & Outlet Stock Posting]
    D --> E[5. Sales Invoicing & Payment Collection]
    E --> B
```

1. **Distribute Products**: Place product displays and consignments in partner retail outlets.
2. **Track Sales & Visits**: Field sales representatives visit outlets on assigned weekly schedules to audit shelf stock and identify refill needs.
3. **Approve & Allocate Refills**: Store managers review refill requests and allocate warehouse inventory.
4. **Schedule & Deliver**: Drivers execute multi-outlet deliveries, transferring stock into live outlet inventory.
5. **Invoice & Collect**: Record outlet consumption sales, generate VAT invoices, and collect payments on agreed credit intervals.

---

## 2. Core Entities & Data Architecture

| Entity | Role & Scope | Key State Column & Allowed Values |
|---|---|---|
| `Outlets` | Retail store master records (location, terms, assigned visit days) | `Status` (`Active`, `Inactive`) |
| `OutletVisits` | Field check-in logs and visual stock audits | `Status` (`Draft`, `Completed`, `Cancelled`) |
| `OutletRestocks` | Refill request headers | `Progress` (`DRAFT`, `PENDING_APPROVAL`, `REVISION_REQUIRED`, `APPROVED`, `PARTIALLY_DELIVERED`, `DELIVERED`, `REJECTED`, `CANCELLED`) |
| `OutletRestockItems` | Line items for refill requests with storage allocation | `Progress` (`PENDING`, `ALLOCATED`, `DELIVERED`, `CANCELLED`) |
| `OutletDeliveries` | Multi-outlet driver delivery dispatch headers | `Progress` (`DRAFT`, `IN_TRANSIT`, `COMPLETED`, `CANCELLED`) |
| `OutletStorages` | Derived live SKU stock balances per outlet (`OutletCode + SKU`) | `Quantity` (integer balance) |
| `OutletMovements` | Ledger of stock additions/deductions at the outlet | `ReferenceType` (`RestockDelivery`, `Consumption`, `Adjustment`) |
| `OutletConsumptions` | Outlet sales consumption records | `Status` (`Draft`, `Invoiced`, `Cancelled`) |
| `OutletConsumptionInvoices` | Official billing VAT invoices generated from consumptions | `Status` (`Draft`, `Issued`, `Paid`, `Cancelled`) |
| `OutletReturns` | Returned items with invoice credit or warehouse intake tracking | `Progress` (`SUBMITTED`, `AWAITING_INVOICE_ADJUSTMENT`, `AWAITING_WAREHOUSE_RECEIPT`, `COMPLETED`, `CANCELLED`) |
| `OutletPayments` | Payment receipts and invoice settlement records | `Status` (`Draft`, `Confirmed`, `Cancelled`) |

---

## 3. Detailed Operational Lifecycles

### 3.1 Store Profiles & Visit Scheduling (`Outlets`)
- Stores are registered with credit limits, payment terms (e.g. 7 days, 15 days, 30 days), and assigned visit days (e.g. `Monday, Thursday`).
- The system groups outlets into route territories to optimize sales representative and driver travel.

The Outlets `NoUpdates` list uses the configured default `VisitFrequencyDays` from
`OutletOperatingRules`. It includes active outlets whose last activity is older than
that number of days, and outlets with no recorded activity. Never-touched outlets come
first, then the oldest activity. An age equal to the limit is not included.
The approved AQL Config override shows `No Updates for {x} Days` from the same setting.
A missing or non-positive default gives no rows and the plain label `No Updates`.
This list uses the default, not each outlet's own visit rule. Other activity metrics,
activity colors, and recent-stream lists keep their existing activity window.

### 3.2 Sales Visits & Shelf Audits (`OutletVisits`)

Today keeps PLANNED visits dated today or earlier, plus any visit with RespondDate today. A visit responded today stays in the list after its Progress changes. Rows sort by Date from newest to oldest; RespondDate does not change the order.

1. **Check-in**: Field representative checks in at the retail outlet via the PWA.
2. **Visual Stock Audit**: Checks physical display quantity for each active SKU.
3. **Refill Recommendation**: If stock is low or nearing stock-out, the visit automatically drafts an `OutletRestocks` request with suggested quantities.
4. **Visit Completion**: Records visit notes, photo verification, and completes the visit record.

### 3.3 Refill Requests & Warehouse Allocation (`OutletRestocks`)

Pending Completion shows approved and partly delivered requests in one list, with the oldest last status change first.

1. **Creation**: Drafted from an outlet visit or created manually by sales operations.
2. **Approval**: Operations manager reviews requested quantities against outlet sales velocity and credit status.
3. **Stock Allocation**: Operations assigns specific warehouse storage bins (`WarehouseCode`, `StorageName`) for each SKU in `OutletRestockItems`.
4. **Stock Reservation**: Warehouse inventory is reserved through negative `StockMovements` (`ReferenceType = OutletRestock`), preventing double-allocation.

#### Force Cancel a delivered restock

Open an active, delivered restock and choose **Cancel** on its View page. A popup checks the live outlet stock and shows how many units it will take back for each SKU. It shows the SKU name when it has one. Otherwise, it shows the SKU code. If the same SKU came from more than one warehouse bin, the popup adds those units together. If any SKU is short, you cannot confirm.

Enter a cancellation reason and choose **Force Cancel**. This takes the units off the outlet shelf and adds them back to their original warehouse bins. It marks the restock and its active delivered lines as `CANCELLED`. It skips lines that were already cancelled. The popup closes after the save and the View page shows the new state.

You need **Force Cancel** access on restocks, **Update** access on restock items, and **Create** access on both outlet and warehouse stock movements. Use **Cancel Restock Request** to cancel the open part of a restock before it is fully delivered.

### 3.4 Multi-Outlet Deliveries (`OutletDeliveries`)
1. **Delivery Header Creation**: Logistics coordinator creates an `OutletDeliveries` header (`Progress = DRAFT`) and selects eligible, allocated `OutletRestockItems` (stored as CSV in `OutletDeliveries.OutletRestockItemCodes`).
2. **Dispatch (`IN_TRANSIT`)**: Driver accepts the delivery manifest and begins the delivery route.
3. **Item-Level Delivery Handoff (`DELIVERED`)**:
   - As the driver delivers items to each outlet, individual `OutletRestockItems` are marked `DELIVERED`.
   - Positive `OutletMovements` records (`ReferenceType = RestockDelivery`, `ReferenceCode = OutletDeliveries.Code`) are posted into the target outlet.
   - `OutletStorages` automatically updates the live SKU balance for that outlet.
4. **Completion (`COMPLETED`)**: When all linked items are marked delivered, the `OutletDeliveries` header transitions to `COMPLETED`.

### 3.5 Sales Consumptions & Invoicing (`OutletConsumptionInvoices`)

Due In 7 Days shows open invoices due from today through seven days from today, with the soonest due first.

1. **Consumption Tracking**: Recorded during regular audit cycles by comparing opening balance + deliveries vs. ending shelf stock. The counted shelf quantity cannot be negative.
2. **Invoice Generation**: Consumed items generate an `OutletConsumptionInvoices` record calculating wholesale price, discounts, and applicable UAE VAT (5%). In the wizard (ITEMS TO BILL step), lines are seeded via `seedInvoiceLines` grouping consumption items per SKU, preserving any manual additions (`_manualQty`) when ticking/unticking consumptions.
3. **Invoice Issuance**: Invoice PDF is generated via the Reports system and dispatched to the outlet's accounting department.

The consumption draft keeps each new return and its stock movement together. Clearing the return or changing the outlet removes its old movement. Changing the return's invoice or warehouse flags rebuilds the movement even when its quantity stays the same.

New returns are saved before their movements. Each movement uses its own return's position, such as `OutletReturns.records.0.Code`. Updates that link older returns to the new invoice use the separate `invoiceAdjustment` role and run after the invoice. Turning invoicing off removes those updates.

#### Edit an uninvoiced consumption

Open the consumption and choose **Edit**. The record must be active and waiting for an invoice. An active invoice that has not been cancelled blocks the edit. The person who made the record can edit it when their user ID matches `CreatedBy`. A user who can create outlet consumption invoices can also edit it. Both need access to update consumptions and create outlet stock movements.

Change **Consumed Qty** or use **Add Items** to pick a SKU with stock at this outlet. **Live Shelf Qty** shows how much stock the change would leave. You can reduce a quantity when the shelf is already at zero or below. To raise a quantity, you need enough stock to cover the extra units. Zero marks an item inactive. Adding the same SKU back uses its old item code. Keep at least one item, or use **Cancel Consumption** to remove all items. Add a reason and choose **Update**.

The edit saves the item changes and posts a stock movement for each changed SKU on today's local date. A cut puts stock back on the shelf. A rise takes more stock off the shelf. The movement uses the original shelf if known, and `_default` otherwise. Its `Notes` holds the reason. Its `ReferenceItemCode` holds the saved item code. It is blank when the SKU first joins this consumption. Linked restocks, returns, and visits keep their saved details.

On **View**, **Edit History** shows when each edit was made, who made it, why, and each item's old and new quantity. The `EditHistory` field stores a JSON list with `at`, `by`, `comment`, and `changes`. The `by` field stores the editor's name. Each change stores `sku`, `from`, and `to`.

### 3.6 Returns (`OutletReturns`)

1. A return linked to a source invoice must use an item listed on that invoice.
2. The available return quantity is the invoiced quantity minus active, non-cancelled returns for the same invoice and item.
3. A new or edited return cannot exceed the available quantity. Editing a return does not count that row twice. A cancelled return does not use any quantity.

### 3.7 Payment Collections & Settlement (`OutletPayments`)
1. **Collection**: Representative collects payment (cheque, bank transfer, or cash) on due date.
2. **Receipting**: An `OutletPayments` record is created for the outlet. On Record Payment, the payment date starts as today. You can pick a past or future date. The form needs a valid date to save. The collector name is filled in for you. When opened from an invoice, that invoice starts selected. Invoice choices made during entry stay on a submitted payment while it waits for approval. The approver can change the allocation before approving it.
3. **Settlement**: An approved payment changes the linked invoice balances. A fully paid invoice is marked paid, restoring the outlet's credit limit.

---

## 4. Frontend & Backend Architecture

- **Domain Logic Layer**: Pure business logic, progress helpers, and payload builders live under `FRONTENT/src/_resource/Operation/{OutletResource}/`.
- **Presentation Layer**: Custom UI overrides, multi-step wizards, and action handlers live under `FRONTENT/src/_ui/AQL/components/Operation/{OutletResource}/`.
- **Form State**: Add, Edit, and workflow pages manage dirty state and submission via `UI_PAGE_STATE.md`.
- **Batch Operations**: The frontend builds the ordered requests. GAS prepares rows and resolves their `$ref` values before writing. Each spreadsheet file is saved in one atomic Sheets API call. There is no rollback across files. See [GAS_PATTERNS.md](GAS_PATTERNS.md).
- **Stock Rows**: Movement writes keep `WarehouseStorages` and `OutletStorages` rows when the balance reaches zero or becomes negative. The same row and code are used for later movements. A screen may hide zero balances.
- **Logic Placement**: Keep business calculations and workflow choices in the frontend. Use GAS for data access, code generation, access checks and write validation. Add pre/post hooks only when the work cannot be handled safely in the frontend. Existing stock hooks still update storage balances.

---

## Maintenance Rule
Update this document whenever outlet visits, restocks, deliveries, returns, invoicing, payment flows, or commercial data models change.
