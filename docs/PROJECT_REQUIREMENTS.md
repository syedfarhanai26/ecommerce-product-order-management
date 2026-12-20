# Project Requirements — E-Commerce Product Catalogue and Order Administration System

## 1. Problem Statement & Purpose

Small retail businesses often manage product details, categories, customer information, and orders across disconnected spreadsheets or manual logs. That leads to:
- Outdated or inconsistent product prices and descriptions.
- Incorrect stock counts (overselling items that are out of stock).
- Poor visibility into what stage an order is in and when its status changed.

This system solves those problems with an **internal administration web application** for staff—not a public customer shopping site.

---

## 2. Target Users

- **Retail Operations Staff:** Oversee daily store operations and dashboard metrics.
- **Catalogue Managers:** Manage categories, products, SKUs, pricing, and stock levels.
- **Order Fulfilment Executives:** Create orders, validate stock, and update order statuses.
- **Customer Service Staff:** Manage customer profiles and check order statuses and history.

---

## 3. Core Functional Modules

1. **Dashboard:** Overview of key operational counts and quick access to admin sections (categories, products, customers, orders, low-stock visibility, recent order statuses).
2. **Product Category Management:** Create, list/view, update, and activate/deactivate categories.
3. **Product Catalogue Management:** Create, list/view, update, and deactivate/archive products; maintain SKU, unit price, category link, and stock quantity.
4. **Customer Management:** Create, list/view, and update customer records (`customerName`, `email`, `phone`, `address`).
5. **Order Creation & Line-Item Management:** Create a `SalesOrder` for a customer with one or more `OrderItem` rows; validate stock before confirmation; calculate line totals, subtotal, tax, and grand total.
6. **Order Lifecycle & Status History:** View order status, update status through valid transitions, handle stock appropriately on cancellation, and record every status change in a status history log.

---

## 4. Required Data Entities & Fields

> **Note:** Where the official L&T EduTech assignment document specifies exact field names, data types, or constraints, those assignment specifications take priority.

### 4.1 `Category`
- `categoryId` (Primary Key)
- `categoryName`
- `description`
- `active` (Boolean)

### 4.2 `Product`
- `productId` (Primary Key)
- `productName`
- `SKU` (Unique product code)
- `categoryId` (Foreign Key -> `Category.categoryId`)
- `unitPrice`
- `stockQuantity`
- `active` (Boolean)

### 4.3 `Customer`
- `customerId` (Primary Key)
- `customerName`
- `email`
- `phone`
- `address`

### 4.4 `SalesOrder`
- `orderId` (Primary Key)
- `customerId` (Foreign Key -> `Customer.customerId`)
- `orderDate`
- `status`
- `subtotal`
- `taxAmount`
- `grandTotal`

### 4.5 `OrderItem`
- `orderItemId` (Primary Key)
- `orderId` (Foreign Key -> `SalesOrder.orderId`)
- `productId` (Foreign Key -> `Product.productId`)
- `quantity`
- `unitPrice`
- `lineTotal`

### 4.6 Order Status History *(Supporting Entity/Table)*
- Required to satisfy the business rule: *"Order status history must be maintained."*
- Exact table/entity name and columns (e.g., `orderStatusHistoryId`, `orderId`, `previousStatus` / `status`, `changedAt`, `remarks`) will be finalized before backend entity creation.

### 4.7 Entity Relationships Summary
```text
Category (1) ──────< (N) Product
Customer (1) ──────< (N) SalesOrder
SalesOrder (1) ────< (N) OrderItem
Product (1) ───────< (N) OrderItem
SalesOrder (1) ────< (N) OrderStatusHistory (supporting history log)
```

---

## 5. Business Rules Explained (Plain Language)

1. **Valid Quantities and Prices:**
   - Order item `quantity` must be a positive integer (`>= 1`).
   - `unitPrice` cannot be negative.
2. **Stock Validation Before Confirmation:**
   - Before an order is confirmed, the backend checks that `product.stockQuantity >= requestedQuantity` for every item.
   - If any item lacks enough stock, the entire order confirmation must fail with a clear error message.
3. **No Negative Inventory:**
   - Stock must never become less than `0`.
4. **Accurate Financial Calculations (Backend Authority):**
   - `lineTotal = quantity * unitPrice`
   - `subtotal = sum(all lineTotals in the order)`
   - `taxAmount` = calculated using the documented, configurable tax rate
   - `grandTotal = subtotal + taxAmount`
   - If items are added, removed, or have quantities changed (while editable), totals must be recalculated.
   - The frontend may compute a preview for the user, **but the backend always recalculates and saves the authoritative numbers**.
5. **Configurable Tax Rate:**
   - We will **not** invent or hardcode a hidden tax percentage.
   - Tax rate will be stored in backend configuration (and documented clearly) so it matches the assignment specification or instructor guidance.
6. **Cancellation Stock Handling:**
   - If an order that already deducted stock is cancelled, the backend must return those item quantities back to each product's `stockQuantity`.
7. **Historical Order Integrity (No Broken References):**
   - Deleting a product from the catalogue must not delete or corrupt past `OrderItem` rows.
   - Products used in past orders should be deactivated (`active = false`) instead of hard-deleted, and `OrderItem.unitPrice` preserves the price at the time of ordering.
8. **Order Status History:**
   - Every time an order is created or changes status, a history record with timestamp (and optional note) is saved.
9. **Database Transaction Consistency:**
   - Operations that touch multiple tables (for example: creating an order + inserting order items + reducing product stock + writing status history) run inside a single database transaction so either all steps succeed or none are saved.

---

## 6. Open Questions & Items to Confirm Before Coding

Before starting backend/frontend generation, the team should confirm:
1. **Exact Tax Percentage:** Does the assignment handout specify a tax percentage (e.g., 0%, 5%, 12%, 18%), or should we default to a clearly documented configurable value (such as `0.00` or `0.18`) in `application.properties`?
2. **Exact Order Status Lifecycle:** Which exact status names does the assignment expect (for example: `PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`)?
3. **Order Item Editing Rules:** After an order is created, in which status(es) are item edits allowed (e.g., only while `PENDING` / `DRAFT`, or also `CONFIRMED`)?
4. **Local Tool Versions:** Confirm installed versions of Java (JDK 17/21/25), Maven, MySQL 8, Node.js, and Angular CLI 17 on both Farhan's and Qureshi's machines.
