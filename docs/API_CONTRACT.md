# API Contract — E-Commerce Product Catalogue and Order Administration System

> **STATUS: FINALIZED FOR BACKEND IMPLEMENTATION (`feature/qureshi-backend`) & ALIGNED WITH ANGULAR FRONTEND (`origin/feature/farhan-frontend`).**
>
> Verified against the Spring Boot `4.0.10` controllers (`CategoryController`, `ProductController`, `CustomerController`, `OrderController`, `DashboardController`), MockMvc integration tests (`ApiIntegrationTest`), and Angular `HttpClient` services (`core/services/api/*`).

---

## 1. General Conventions

- **Base URL (local dev):** `http://localhost:8080/api`
- **Base URL (live Railway production):** `https://backend-production-c4775b05.up.railway.app/api`
- **CORS Allowed Origins:** Configurable via `app.cors.allowed-origins` (`http://localhost:4200` locally; restricted to `https://frontend-production-142a5b04.up.railway.app` in Railway production)
- **Content-Type:** `application/json`
- **Date/Time Format:** ISO-8601 UTC (`java.time.Instant`, e.g., `2026-12-20T09:15:00Z`)
- **Monetary Precision:** 2-decimal numbers rounded with `RoundingMode.HALF_UP` (`DECIMAL(12, 2)` in MySQL)
- **Configured Tax Rate:** `app.tax-rate=0.00` by default (configurable via `APP_TAX_RATE` or `application-local.properties`)
- **Low-Stock Threshold:** `app.low-stock-threshold=10` (active products with `stockQuantity <= threshold`)

### Standard Error Response (`ApiErrorResponse`)
Returned on `400 Bad Request`, `404 Not Found`, `409 Conflict`, and `500 Internal Server Error` (matches Angular `ApiErrorPayload`):
```json
{
  "timestamp": "2026-12-20T09:00:00Z",
  "status": 409,
  "error": "Conflict",
  "message": "Insufficient stock for WM-1001 (available: 5, requested: 99)",
  "fieldErrors": {
    "quantity": "Requested quantity exceeds available stock (5)"
  }
}
```

---

## 2. Category Endpoints (`/api/categories`)

| Action | Method | Endpoint | Success Status | Error Statuses |
| :--- | :--- | :--- | :--- | :--- |
| List all categories | `GET` | `/api/categories` | `200 OK` | — |
| Get category by ID | `GET` | `/api/categories/{categoryId}` | `200 OK` | `404` |
| Create category | `POST` | `/api/categories` | `201 Created` (`Location` header) | `400`, `409` |
| Update category | `PUT` | `/api/categories/{categoryId}` | `200 OK` | `400`, `404`, `409` |
| Delete / deactivate category | `DELETE` | `/api/categories/{categoryId}` | `204 No Content` | `404` |

- **Behavior Note:** `DELETE` physically deletes unreferenced categories, and soft-deactivates (`active = false`) categories that still have linked products.
- **Request (`CategoryRequest`):** `categoryName` (required, max 120, case-insensitive unique), `description` (optional, max 500), `active` (required boolean).
```json
{
  "categoryName": "Electronics",
  "description": "Displays, docking stations, and desktop hardware",
  "active": true
}
```
- **Response (`CategoryResponse`):**
```json
{
  "categoryId": 1,
  "categoryName": "Electronics",
  "description": "Displays, docking stations, and desktop hardware",
  "active": true,
  "productCount": 2
}
```

---

## 3. Product Endpoints (`/api/products`)

| Action | Method | Endpoint | Success Status | Error Statuses |
| :--- | :--- | :--- | :--- | :--- |
| List all products | `GET` | `/api/products` | `200 OK` | — |
| Get product by ID | `GET` | `/api/products/{productId}` | `200 OK` | `404` |
| Create product | `POST` | `/api/products` | `201 Created` (`Location` header) | `400`, `404`, `409` |
| Update product | `PUT` | `/api/products/{productId}` | `200 OK` | `400`, `404`, `409` |
| Delete / archive product | `DELETE` | `/api/products/{productId}` | `204 No Content` | `404` |

- **Confirmed JSON Property Casing:** Uses lowercase `sku` (normalized uppercase internally on save).
- **Behavior Note:** `DELETE` physically deletes unreferenced products, and soft-deactivates (`active = false`) products referenced by any historical `OrderItem`.
- **Request (`ProductRequest`):** `productName` (required, max 150), `sku` (required, max 64, unique), `categoryId` (required), `unitPrice` (required, `>= 0.00`, max 10 integer / 2 decimal digits), `stockQuantity` (required, `>= 0`), `active` (required boolean).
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
- **Response (`ProductResponse`):**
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

---

## 4. Customer Endpoints (`/api/customers`)

| Action | Method | Endpoint | Success Status | Error Statuses |
| :--- | :--- | :--- | :--- | :--- |
| List all customers | `GET` | `/api/customers` | `200 OK` | — |
| Get customer by ID | `GET` | `/api/customers/{customerId}` | `200 OK` | `404` |
| Create customer | `POST` | `/api/customers` | `201 Created` (`Location` header) | `400`, `409` |
| Update customer | `PUT` | `/api/customers/{customerId}` | `200 OK` | `400`, `404`, `409` |
| Delete customer | `DELETE` | `/api/customers/{customerId}` | `204 No Content` | `404`, `409` |

- **Behavior Note:** `email` is normalized lowercase and must be unique (`409 Conflict` on duplicate). Deleting a customer who has existing `SalesOrder` records returns `409 Conflict`.
- **Request (`CustomerRequest`):**
```json
{
  "customerName": "Asha Retailers",
  "email": "orders@asharetailers.example",
  "phone": "+91-9876543210",
  "address": "42 MG Road, Bengaluru"
}
```
- **Response (`CustomerResponse`):**
```json
{
  "customerId": 5,
  "customerName": "Asha Retailers",
  "email": "orders@asharetailers.example",
  "phone": "+91-9876543210",
  "address": "42 MG Road, Bengaluru"
}
```

---

## 5. SalesOrder, OrderItem & Status History Endpoints (`/api/orders`)

| Action | Method | Endpoint | Success Status | Error Statuses |
| :--- | :--- | :--- | :--- | :--- |
| List all orders | `GET` | `/api/orders` | `200 OK` | — |
| Get order details | `GET` | `/api/orders/{orderId}` | `200 OK` | `404` |
| Create order (multi-item) | `POST` | `/api/orders` | `201 Created` (`Location` header) | `400`, `404`, `409` |
| Update order status | `PATCH` | `/api/orders/{orderId}/status` | `200 OK` | `400`, `404`, `409` |
| Cancel order (via DELETE) | `DELETE` | `/api/orders/{orderId}` | `204 No Content` | `404`, `409` |
| Get order status history | `GET` | `/api/orders/{orderId}/history` | `200 OK` | `404` |
| Replace pending order items | `PUT` | `/api/orders/{orderId}/items` | `200 OK` | `400`, `404`, `409` |
| Add item to pending order | `POST` | `/api/orders/{orderId}/items` | `200 OK` | `400`, `404`, `409` |
| Update pending item quantity | `PATCH` | `/api/orders/{orderId}/items/{orderItemId}` | `200 OK` | `400`, `404`, `409` |
| Remove pending order item | `DELETE` | `/api/orders/{orderId}/items/{orderItemId}` | `200 OK` | `404`, `409` |

### Supported `OrderStatus` Transitions
- `PENDING` → `CONFIRMED`, `CANCELLED`
- `CONFIRMED` → `PROCESSING`, `CANCELLED`
- `PROCESSING` → `SHIPPED`, `CANCELLED`
- `SHIPPED` → `DELIVERED`
- `DELIVERED` → *(terminal)*
- `CANCELLED` → *(terminal)*

### Business Rules Summary
- Orders start as `PENDING`, validate active products and sufficient stock inside a single `@Transactional` boundary, deduct stock immediately, snapshot `Product.unitPrice`, compute `lineTotal`, `subtotal`, `taxAmount`, `grandTotal`, and record the initial `OrderStatusHistory` row.
- Item editing (`PUT/POST/PATCH/DELETE .../items`) is restricted to `PENDING` orders and adjusts product stock strictly by quantity deltas.
- Transitioning to `CANCELLED` (via `PATCH /status` or `DELETE /api/orders/{orderId}`) restores reserved stock **exactly once**. Duplicate cancellation fails with `409 Conflict`.

### Sample Payloads
- **Create Order Request (`POST /api/orders`):**
```json
{
  "customerId": 5,
  "items": [
    { "productId": 10, "quantity": 2 }
  ],
  "notes": "Priority desk delivery"
}
```
- **Order Response (`SalesOrderResponse`):**
```json
{
  "orderId": 101,
  "customerId": 5,
  "customerName": "Asha Retailers",
  "customerEmail": "orders@asharetailers.example",
  "orderDate": "2026-12-20T09:15:00Z",
  "status": "PENDING",
  "notes": "Priority desk delivery",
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
      "remarks": "Priority desk delivery"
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

## 6. Dashboard Summary Endpoint (`/api/dashboard`)

| Action | Method | Endpoint | Success Status |
| :--- | :--- | :--- | :--- |
| Get dashboard metrics | `GET` | `/api/dashboard` | `200 OK` |

- **Response (`DashboardSummaryResponse`):**
```json
{
  "totalProducts": 10,
  "activeProducts": 9,
  "totalCategories": 5,
  "activeCategories": 4,
  "totalCustomers": 5,
  "totalOrders": 3,
  "totalSalesAmount": 39394.00,
  "lowStockCount": 4,
  "orderStatusSummary": [
    { "status": "PENDING", "count": 1 },
    { "status": "CONFIRMED", "count": 1 },
    { "status": "PROCESSING", "count": 0 },
    { "status": "SHIPPED", "count": 0 },
    { "status": "DELIVERED", "count": 0 },
    { "status": "CANCELLED", "count": 1 }
  ],
  "recentOrders": [],
  "lowStockProducts": []
}
```
- **Frontend Alignment Note:** `DashboardSummaryResponse` matches Farhan's `DashboardSummary` TypeScript interface 1-to-1. Angular's `DashboardApiService` can call `GET /api/dashboard` directly (or aggregate via `forkJoin`), and `ProductResponse` uses lowercase `sku` which `mapProductFromDto` reads directly.

---

## 7. Administrator Authentication & Access Control (`/api/auth`)

> **Status: Backend Implemented (`feature/qureshi-admin-auth` merged in `main`) & Frontend Integrated (`feature/farhan-admin-auth`).**
>
> Enforced server-side via Spring Security `7.0.x` + OAuth2 Resource Server Nimbus `HS256` JWTs (`BCryptPasswordEncoder` for administrator password verification), paired with Angular client-side route guards, Bearer token attachment, and session handling.

### Endpoints

| Action | Method | Endpoint | Auth Required | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Public Health Check | `GET` | `/api/health` | Public (`permitAll`) | Returns `{"status":"UP"}` with zero sensitive data for platform healthchecks |
| Administrator Sign In | `POST` | `/api/auth/login` | Public (`permitAll`) | Frontend omits `Authorization` header |
| CORS Preflight | `OPTIONS` | `/**` | Public (`permitAll`) | Allowed for configured `app.cors.allowed-origins` |
| Protected Admin APIs | All | `/api/dashboard/**`, `/api/categories/**`, `/api/products/**`, `/api/customers/**`, `/api/orders/**` | `Bearer <token>` (`ROLE_ADMIN`) | Returns `401` if unauthenticated/invalid/expired, `403` without `ADMIN` authority |
| Administrator Sign Out (optional revocation hook) | `POST` | `/api/auth/logout` | `Bearer <token>` | Backend uses stateless JWTs (`404 Not Found` if unimplemented); Angular clears `sessionStorage` immediately and swallows errors via `catchError(() => EMPTY)` |

### Sign-In Request (`POST /api/auth/login`)

```json
{
  "username": "administrator",
  "password": "<user-entered-password>"
}
```

### Sign-In Success Response (`200 OK`)

```json
{
  "accessToken": "<signed-jwt-access-token>",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": {
    "username": "administrator",
    "role": "ADMIN"
  }
}
```

### Token Format, Role Enforcement & Error Behavior
- **Token Format & Role:** `tokenType` defaults to `"Bearer"`. `user.role` must equal `"ADMIN"` (backend checks `"ROLE_ADMIN"` authority in `AuthService`; frontend `AuthService` rejects non-`ADMIN` sessions).
- **Authorization Header:** Angular `AuthInterceptor` attaches `Authorization: Bearer <accessToken>` to protected `/api/**` requests (omitting it on `/api/auth/login` and calls marked `SKIP_AUTH_HANDLING`).
- **Frontend Route Access:** Unauthenticated navigation to `/dashboard`, `/categories`, `/products`, `/customers`, or `/orders` (including child/layout routes) is redirected by `authGuard` / `authChildGuard` to `/login` preserving a sanitized internal `returnUrl`; authenticated administrators visiting `/login` are redirected to `/dashboard` via `guestOnlyGuard`.
- **HTTP `401 Unauthorized` Behavior:**
  - On `POST /api/auth/login`: Spring Boot returns `401 Unauthorized` (`InvalidCredentialsException`) with `{ "timestamp": "...", "status": 401, "error": "Unauthorized", "message": "Invalid username or password", "fieldErrors": {} }`. Angular displays the error banner without triggering a redirect loop.
  - On missing/blank login fields: Spring Boot returns `400 Bad Request` with `fieldErrors`.
  - On protected endpoints: `RestAuthenticationEntryPoint` returns `401 Unauthorized` (`"Authentication is required to access this resource."`); Angular `AuthInterceptor` clears `window.sessionStorage` (`retailops_admin_session`) and redirects to `/login?reason=expired` with a sanitized `returnUrl`.
- **HTTP `403 Forbidden` Behavior:** `RestAccessDeniedHandler` returns `403 Forbidden` (`"You do not have administrator permission to perform this action."`), rendered directly by the frontend error alert.

### Stateless JWT Expiration & Logout Behavior
- Backend sessions are **stateless** (`SessionCreationPolicy.STATELESS`); JWTs expire after `app.security.jwt.expiration-seconds` (`JWT_EXPIRATION`, default `3600` seconds).
- Angular computes `expiresAt = Date.now() + expiresIn * 1000` (defaulting to `3600` seconds if omitted), stores only the token session (never the password) in `window.sessionStorage`, clears expired sessions proactively via expiry timers and route checks (`?reason=expired`), and immediately clears client state on **Sign Out** (`?reason=logout`) while issuing a best-effort `POST /api/auth/logout` request that gracefully ignores `404 Not Found` under stateless JWT auth.

---

## 8. Integration Status & Synchronization Rules

1. Both `feature/farhan-frontend` (`486d15a`) and `feature/qureshi-backend` (`665bdbd`) were merged onto `main` (`185c05e`).
2. `feature/qureshi-admin-auth` (merged onto `main` at `8c31ab5`) implements Spring Security + Nimbus JWT authentication (`34/34` JUnit 5 & MockMvc tests passing), aligned with `feature/farhan-admin-auth` Angular login, functional guards, HTTP Bearer interceptor, and logout.
3. Production Angular builds (`environment.ts`) use the real Spring Boot `HttpClient` services (`useMockData: false`) against `https://backend-production-c4775b05.up.railway.app/api` (`DEPLOYMENT.md`).
4. **Deployment Prerequisite:** Before deploying the authenticated `main` build to Railway, configure `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `JWT_SECRET` (`>= 32` bytes) in Railway service variables (`backend/railway.json` uses the public `healthcheckPath: /api/health`).
5. Keep this file synchronized whenever any endpoint, DTO field, authentication claim, or CORS/tax configuration changes.
