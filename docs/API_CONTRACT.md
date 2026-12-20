# API Contract (UNFINISHED DRAFT TEMPLATE)

> **STATUS: UNFINISHED TEMPLATE — DO NOT IMPLEMENT AGAINST THIS YET.**
>
> This file is a starter template created during the Foundation phase.
> No backend endpoints exist yet. Exact URLs, field names, validation rules, status enums, and response payloads will be filled in and confirmed once the official assignment field specifications and backend entity models are finalized.

---

## What Is an API Contract? (Quick Guide)

An **API Contract** is a shared agreement between the **Frontend (Angular)** and **Backend (Spring Boot)**:
- It lists the exact URL each screen will call (e.g., `/api/...`).
- It defines the HTTP method (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- It defines the exact JSON fields sent in the request and returned in the response.
- It defines how validation and business-rule errors are formatted so the frontend can display helpful messages to staff.

---

## 1. General Conventions `[TBD]`

- **Base URL (local dev):** `http://localhost:8080/api` *(TBD — confirm port and prefix)*
- **Content-Type:** `application/json`
- **Date/Time Format:** ISO-8601 (e.g., `2026-12-20T10:30:00`) *(TBD)*
- **Standard Error Response Structure:** `[TBD — e.g., timestamp, status, error, message, fieldErrors]`

---

## 2. Category Endpoints `[TBD — Draft]`

| Action | Method | Endpoint | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| List all categories | `GET` | `/api/categories` | `TBD` | Optional filter by `active` |
| Get category by ID | `GET` | `/api/categories/{categoryId}` | `TBD` | |
| Create category | `POST` | `/api/categories` | `TBD` | Requires `categoryName` |
| Update category | `PUT` | `/api/categories/{categoryId}` | `TBD` | |
| Activate/Deactivate category | `PATCH` | `/api/categories/{categoryId}/status` | `TBD` | Soft-delete / toggle `active` |

**Expected Fields (subject to assignment spec):**
- `categoryId`, `categoryName`, `description`, `active`

---

## 3. Product Endpoints `[TBD — Draft]`

| Action | Method | Endpoint | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| List products | `GET` | `/api/products` | `TBD` | Optional search / category / active filters |
| Get product by ID | `GET` | `/api/products/{productId}` | `TBD` | |
| Create product | `POST` | `/api/products` | `TBD` | Validate unique `SKU`, `unitPrice >= 0`, `stockQuantity >= 0` |
| Update product | `PUT` | `/api/products/{productId}` | `TBD` | |
| Adjust stock / status | `PATCH` | `/api/products/{productId}/...` | `TBD` | Must prevent negative stock |
| Deactivate / Archive product | `DELETE` or `PATCH` | `/api/products/{productId}` | `TBD` | Must NOT break historical `OrderItem` references |

**Expected Fields (subject to assignment spec):**
- `productId`, `productName`, `SKU`, `categoryId`, `unitPrice`, `stockQuantity`, `active`

---

## 4. Customer Endpoints `[TBD — Draft]`

| Action | Method | Endpoint | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| List customers | `GET` | `/api/customers` | `TBD` | |
| Get customer by ID | `GET` | `/api/customers/{customerId}` | `TBD` | |
| Create customer | `POST` | `/api/customers` | `TBD` | |
| Update customer | `PUT` | `/api/customers/{customerId}` | `TBD` | |

**Expected Fields (subject to assignment spec):**
- `customerId`, `customerName`, `email`, `phone`, `address`

---

## 5. SalesOrder & OrderItem Endpoints `[TBD — Draft]`

| Action | Method | Endpoint | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| List orders | `GET` | `/api/orders` | `TBD` | Filter by status/customer/date `[TBD]` |
| Get order details | `GET` | `/api/orders/{orderId}` | `TBD` | Includes `items` and `statusHistory` |
| Create order (with items) | `POST` | `/api/orders` | `TBD` | Backend calculates `lineTotal`, `subtotal`, `taxAmount`, `grandTotal` & validates stock |
| Update order items | `PUT` | `/api/orders/{orderId}` | `TBD` | Recalculates totals & adjusts stock `[TBD by allowed status]` |
| Update order status / cancel | `PATCH` | `/api/orders/{orderId}/status` | `TBD` | Records status history; restores stock on cancellation |
| Get order status history | `GET` | `/api/orders/{orderId}/history` | `TBD` | Chronological status transitions |

**Expected Order Fields (subject to assignment spec):**
- `SalesOrder`: `orderId`, `customerId`, `orderDate`, `status`, `subtotal`, `taxAmount`, `grandTotal`
- `OrderItem`: `orderItemId`, `orderId`, `productId`, `quantity`, `unitPrice`, `lineTotal`

---

## 6. Dashboard Summary Endpoint `[TBD — Optional/Draft]`

| Action | Method | Endpoint | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Get dashboard metrics | `GET` | `/api/dashboard` | `TBD` | Counts of products, low-stock items, customers, orders by status |

---

## 7. Next Steps to Finalize This Contract

1. Confirm exact field names and status values from the L&T EduTech assignment specification.
2. Confirm the tax rate configuration rule.
3. Add concrete JSON request/response examples and HTTP status codes (`200`, `201`, `400`, `404`, `409`) as Qureshi implements each backend controller.
4. Keep this file synchronized whenever any endpoint changes.
