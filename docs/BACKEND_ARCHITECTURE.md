# Backend Architecture (`feature/qureshi-backend`)

**Framework:** Spring Boot `4.0.10` (`Java 25`, Maven `3.9.11`)  
**Database:** MySQL `8.4` LTS (H2 MySQL-mode for automated tests)  
**Target Domain:** Internal Retail Operations, Catalogue, and Order Administration

---

## 1. Layered Architecture

```text
HTTP Request (Angular / Postman)
   │
   ▼
Spring Security FilterChain (`SecurityConfig`)
   ├── OPTIONS /** & POST /api/auth/login -> permitAll
   ├── Bearer JWT -> NimbusJwtDecoder (HS256, exp, iss, aud) -> ROLE_ADMIN check
   └── 401 RestAuthenticationEntryPoint / 403 RestAccessDeniedHandler (ApiErrorResponse)
   │
   ▼
REST Controllers (`com.ecommerce.controller`)        [Validation @Valid, HTTP status codes, Location headers]
   │
   ▼
Service Layer (com.ecommerce.service)              [@Transactional boundaries, locking, totals, state rules]
   │          ├──▶ EntityMapper                    [Entity -> DTO conversion, 2-decimal HALF_UP scaling]
   │          └──▶ AppProperties                   [Configurable taxRate, lowStockThreshold, CORS origins]
   ▼
Repositories (com.ecommerce.repository)            [Spring Data JPA, @EntityGraph, PESSIMISTIC_WRITE locks]
   │
   ▼
JPA Entities (com.ecommerce.entity)                [MySQL 8.4 relational tables, FKs, unique constraints, indexes]

Cross-Cutting:
- GlobalExceptionHandler (@RestControllerAdvice) -> uniform ApiErrorResponse JSON (400 / 404 / 409 / 500)
- WebConfig (WebMvcConfigurer)                   -> CORS for /api/** (default http://localhost:4200)
```

---

## 2. Package Structure

| Package | Components | Responsibility |
| :--- | :--- | :--- |
| `com.ecommerce` | `EcommerceApplication` | Spring Boot entry point |
| `com.ecommerce.config` | `AppProperties`, `SecurityProperties`, `WebConfig`, `SecurityConfig` | Typed `@ConfigurationProperties`, `/api/**` CORS mapping, stateless Spring Security filter chain & Nimbus HS256 JWT encoder/decoder |
| `com.ecommerce.security` | `AdminUserDetailsService`, `JwtTokenService`, `RestAuthenticationEntryPoint`, `RestAccessDeniedHandler` | Environment-configured admin principal with `BCryptPasswordEncoder`, JWT claim generation (`iss`, `aud`, `roles`), and `401`/`403` JSON error responses |
| `com.ecommerce.enumeration` | `OrderStatus` | Six lifecycle states (`PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`) and transition matrix |
| `com.ecommerce.entity` | `Category`, `Product`, `Customer`, `SalesOrder`, `OrderItem`, `OrderStatusHistory` | Persistent JPA entities mapped to `categories`, `customers`, `products`, `sales_orders`, `order_items`, `order_status_history` |
| `com.ecommerce.repository` | `CategoryRepository`, `ProductRepository`, `CustomerRepository`, `SalesOrderRepository`, `OrderItemRepository`, `OrderStatusHistoryRepository` | Derived lookups, batch `@EntityGraph` fetches, and pessimistic write locks (`findByIdForUpdate`) |
| `com.ecommerce.dto` | `20` Java `record` types | Validated request payloads (including `LoginRequest`), response projections (`LoginResponse`, `AuthUserResponse`), and `ApiErrorResponse` |
| `com.ecommerce.mapper` | `EntityMapper` | Maps domain entities to response DTOs with scaled `BigDecimal` amounts |
| `com.ecommerce.exception` | `InvalidCredentialsException`, `ResourceNotFoundException`, `DuplicateResourceException`, `InsufficientStockException`, `BusinessRuleException`, `GlobalExceptionHandler` | Domain & auth exceptions mapped to clean HTTP error responses (`400`/`401`/`403`/`404`/`409`) without stack-trace leakage |
| `com.ecommerce.service` | `AuthService`, `CategoryService`, `ProductService`, `CustomerService`, `OrderService`, `DashboardService` | Admin authentication, business rules, stock locking, financial calculations, and operational aggregation |
| `com.ecommerce.controller` | `AuthController`, `CategoryController`, `ProductController`, `CustomerController`, `OrderController`, `DashboardController` | REST endpoints under `/api/**` (`POST /api/auth/login` public; resource APIs `ROLE_ADMIN` protected) |

---

## 3. Core Business Rules Implemented

1. **Immediate Stock Reservation & Deadlock-Safe Locking:**
   - `OrderService.createOrder` aggregates duplicate `productId` lines, sorts product IDs ascending, and acquires `PESSIMISTIC_WRITE` row locks (`ProductRepository.findByIdForUpdate`) before checking `active` status and available `stockQuantity`.
   - Stock is deducted immediately when the `PENDING` order is created. Any failure throws and rolls back the entire `@Transactional` unit.
2. **Authoritative Backend Financial Calculations:**
   - Every `OrderItem` captures `unitPrice` as a `BigDecimal` snapshot from `Product.unitPrice` at creation/addition time.
   - `lineTotal = unitPrice * quantity`, `subtotal = sum(lineTotal)`, `taxAmount = subtotal * app.tax-rate`, `grandTotal = subtotal + taxAmount`, all rounded to 2 decimals with `RoundingMode.HALF_UP`.
3. **Order Lifecycle & Single-Shot Cancellation Restoration:**
   - `OrderService.updateOrderStatus` acquires `SalesOrderRepository.findByIdForUpdate`, validates transitions via `OrderStatus.canTransitionTo`, restores stock once when entering `CANCELLED`, and appends an `OrderStatusHistory` record.
   - Because `CANCELLED` has no outgoing transitions (`EnumSet.noneOf`), duplicate cancellation via `PATCH /status` or `DELETE /api/orders/{id}` fails with `409 Conflict` and never restores stock twice.
4. **Pending-Only Item Editing:**
   - `replaceOrderItems`, `addOrderItem`, `updateOrderItemQuantity`, and `removeOrderItem` require `status == PENDING`, adjust product stock strictly by quantity deltas, preserve existing line-item price snapshots, and recalculate order totals.
5. **Historical Integrity:**
   - `CategoryService.deleteCategory` deactivates (`active = false`) categories linked to products and physically deletes only unreferenced categories.
   - `ProductService.deleteProduct` deactivates products referenced by any `OrderItem` so historical order lines remain intact.
   - `CustomerService.deleteCustomer` rejects (`409 Conflict`) deletion of customers who have orders.

6. **Stateless Admin JWT Security & Authorization:**
   - `AdminUserDetailsService` provisions the single environment-configured administrator (`ADMIN_USERNAME`, `ADMIN_PASSWORD`) using `BCryptPasswordEncoder` (accepts plaintext hashed at startup or pre-hashed BCrypt, never embeds default credentials).
   - `JwtTokenService` signs HS256 JWTs (`NimbusJwtEncoder`) with `iss`, `aud`, `sub`, `iat`, `exp` (`JWT_EXPIRATION`, default `3600s`), `jti`, `role`, and `roles: ["ADMIN"]`, verified by `NimbusJwtDecoder` using `JWT_SECRET` (`>= 32` bytes).
   - All business APIs (`/api/dashboard/**`, `/api/categories/**`, `/api/products/**`, `/api/customers/**`, `/api/orders/**`) require `ROLE_ADMIN`; `POST /api/auth/login` and `OPTIONS /**` CORS preflights are public.
   - Stateless mode does not expose a fake `/api/auth/logout` revocation endpoint; client-side logout discards the stored token and server tokens naturally expire at `exp`.

---

## Production Deployment Architecture (Railway)

- **Runtime Container:** `backend/Dockerfile` compiles the application with `maven:3.9-eclipse-temurin:25-noble` and runs the Spring Boot JAR on `eclipse-temurin:25-jre-noble` with `-Xmx384m` inside Railway's 512 MB service limit.
- **Networking & Resilience:** Listens on `${PORT}` / `0.0.0.0`, uses bounded HikariCP connections (`DB_POOL_MAX_SIZE=5`, `DB_POOL_MIN_IDLE=1`), and connects exclusively over Railway private networking (`mysql.railway.internal:3306`) to a persistent managed MySQL volume (`MySQL 9.7.4` on Railway; `MySQL 8.4` locally).
- **Platform Settings (`backend/railway.json`):** Healthcheck at `/api/dashboard` and `sleepApplication: true` to conserve free usage credits.
