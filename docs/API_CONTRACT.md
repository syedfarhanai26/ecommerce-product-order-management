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

## 7. Proposed Frontend DTO Assumptions `[UNCONFIRMED — PENDING QURESHI BACKEND]`

> **Important:** The JSON structures below are **frontend development proposals only**, derived from `PROJECT_GUIDE.md` and `docs/PROJECT_REQUIREMENTS.md`. They are **NOT confirmed backend responses**. Angular services will use adaptable DTO mapping layers so field names or wrapper formats can be adjusted once Qureshi finalizes the Spring Boot controllers.

### 7.1 Standard Error Payload (Proposed)
```json
{
  "timestamp": "2026-12-20T09:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Insufficient stock for SKU-1001",
  "fieldErrors": {
    "quantity": "Requested quantity exceeds available stock"
  }
}
```

### 7.2 Category DTOs (Proposed)
- **Response (`GET /api/categories`, `GET /api/categories/{categoryId}`):**
```json
{
  "categoryId": 1,
  "categoryName": "Electronics",
  "description": "Consumer electronics and accessories",
  "active": true
}
```
- **Create / Update Request (`POST /api/categories`, `PUT /api/categories/{categoryId}`):**
```json
{
  "categoryName": "Electronics",
  "description": "Consumer electronics and accessories",
  "active": true
}
```

### 7.3 Product DTOs (Proposed)
- **Response (`GET /api/products`, `GET /api/products/{productId}`):**
```json
{
  "productId": 10,
  "productName": "Wireless Mouse",
  "sku": "WM-1001",
  "categoryId": 1,
  "categoryName": "Electronics",
  "unitPrice": 24.99,
  "stockQuantity": 45,
  "active": true
}
```
> *Note on casing:* Assignment spec lists `SKU`. Frontend adapter will accept either `sku` or `SKU` if the backend serializes either property name.

- **Create / Update Request (`POST /api/products`, `PUT /api/products/{productId}`):**
```json
{
  "productName": "Wireless Mouse",
  "sku": "WM-1001",
  "categoryId": 1,
  "unitPrice": 24.99,
  "stockQuantity": 45,
  "active": true
}
```

### 7.4 Customer DTOs (Proposed)
- **Response (`GET /api/customers`, `GET /api/customers/{customerId}`):**
```json
{
  "customerId": 5,
  "customerName": "Asha Retailers",
  "email": "orders@asharetailers.example",
  "phone": "+91-9876543210",
  "address": "42 MG Road, Bengaluru"
}
```
- **Create / Update Request (`POST /api/customers`, `PUT /api/customers/{customerId}`):**
```json
{
  "customerName": "Asha Retailers",
  "email": "orders@asharetailers.example",
  "phone": "+91-9876543210",
  "address": "42 MG Road, Bengaluru"
}
```

### 7.5 SalesOrder, OrderItem & Status History DTOs (Proposed)
- **Create Order Request (`POST /api/orders`):**
```json
{
  "customerId": 5,
  "items": [
    {
      "productId": 10,
      "quantity": 2
    }
  ]
}
```
> *Note:* Frontend sends `customerId` and item `{ productId, quantity }`. Backend remains the authority for `unitPrice`, `lineTotal`, `subtotal`, `taxAmount`, `grandTotal`, and stock validation.

- **Order Response (`GET /api/orders`, `GET /api/orders/{orderId}`):**
```json
{
  "orderId": 101,
  "customerId": 5,
  "customerName": "Asha Retailers",
  "orderDate": "2026-12-20T09:15:00Z",
  "status": "PENDING",
  "subtotal": 49.98,
  "taxAmount": 0.00,
  "grandTotal": 49.98,
  "items": [
    {
      "orderItemId": 201,
      "orderId": 101,
      "productId": 10,
      "productName": "Wireless Mouse",
      "sku": "WM-1001",
      "quantity": 2,
      "unitPrice": 24.99,
      "lineTotal": 49.98
    }
  ],
  "statusHistory": [
    {
      "historyId": 301,
      "orderId": 101,
      "previousStatus": null,
      "status": "PENDING",
      "changedAt": "2026-12-20T09:15:00Z",
      "remarks": "Order created"
    }
  ]
}
```

- **Update Order Status Request (`PATCH /api/orders/{orderId}/status`):**
```json
{
  "status": "CONFIRMED",
  "remarks": "Stock verified and confirmed by operations staff"
}
```

---

## 8. Next Steps to Finalize This Contract

1. Confirm exact field names (`sku` vs `SKU`), status enum values, and tax rate configuration from the L&T EduTech assignment specification and Qureshi's backend.
2. Add verified HTTP status codes (`200`, `201`, `400`, `404`, `409`) and actual Postman response samples as Qureshi implements each Spring Boot controller.
3. Keep this file synchronized whenever any endpoint changes.
