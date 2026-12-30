# E-Commerce Product Catalogue & Order Administration — Backend

Spring Boot `4.0.10` (Java `25`) REST API backend developed by **Mohammed Choudry Qureshi** (`feature/qureshi-backend`) for the L&T EduTech internal retail administration application.

---

## 1. Tech Stack

- **Java:** JDK 25
- **Framework:** Spring Boot `4.0.10` (Spring Web MVC, Spring Security `7.0.x`, OAuth2 Resource Server / Nimbus `HS256` JWT, Spring Data JPA, Hibernate `7.2.x`, Jakarta Validation)
- **Build Tool:** Maven Wrapper `3.9.11` (`mvnw.cmd` / `mvnw`)
- **Database:** MySQL `8.4` LTS (runtime), H2 in-memory MySQL mode (automated JUnit 5 tests)
- **Testing:** JUnit 5, Spring Boot Test, Spring Security Test, MockMvc, AssertJ

---

## 2. Configuration & Environment Variables

Configuration lives in [src/main/resources/application.properties](src/main/resources/application.properties). Sensitive credentials are **never** hardcoded or committed.

| Property | Env Var | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `server.port` | `SERVER_PORT` | `8080` | HTTP port |
| `spring.datasource.url` | `DB_URL` | `jdbc:mysql://localhost:3306/ecommerce_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` | MySQL 8.4 JDBC URL |
| `spring.datasource.username` | `DB_USERNAME` | `ecommerce_app` | MySQL username |
| `spring.datasource.password` | `DB_PASSWORD` | *(empty)* | MySQL password |
| `spring.jpa.hibernate.ddl-auto` | `JPA_DDL_AUTO` | `validate` | Validates tables against `database/schema.sql` |
| `app.tax-rate` | `APP_TAX_RATE` | `0.00` | Decimal tax rate (`0.18` = 18%) |
| `app.low-stock-threshold` | `APP_LOW_STOCK_THRESHOLD` | `10` | Active stock threshold for dashboard alerts |
| `app.cors.allowed-origins` | `APP_CORS_ALLOWED_ORIGINS` | `http://localhost:4200` | Allowed Angular origins |
| `app.security.admin.username` | `ADMIN_USERNAME` | *(required)* | Environment-provisioned administrator username |
| `app.security.admin.password` | `ADMIN_PASSWORD` | *(required)* | Administrator password (or BCrypt hash), hashed via `BCryptPasswordEncoder` |
| `app.security.jwt.secret` | `JWT_SECRET` | *(required)* | HS256 signing secret (`>= 32` UTF-8 bytes / 256 bits) |
| `app.security.jwt.expiration-seconds` | `JWT_EXPIRATION` | `3600` | Signed access-token TTL in seconds |
| `app.security.jwt.issuer` | `JWT_ISSUER` | `ecommerce-admin-api` | Expected JWT `iss` claim |
| `app.security.jwt.audience` | `JWT_AUDIENCE` | `ecommerce-admin-ui` | Expected JWT `aud` claim |

### Optional Local Override File
Copy `src/main/resources/application-local.properties.example` to `src/main/resources/application-local.properties` (gitignored) and run with `--spring.profiles.active=local`.

---

## 3. Database Setup (MySQL 8.4)

1. Ensure MySQL 8.4 Server is running on `localhost:3306`.
2. Execute `../database/schema.sql` to create `ecommerce_db` and all 6 tables (`categories`, `customers`, `products`, `sales_orders`, `order_items`, `order_status_history`).
3. Optionally execute `../database/seed.sql` to load sample categories, customers, products, and orders.
4. Ensure your MySQL user (`ecommerce_app` or custom `DB_USERNAME`) has privileges on `ecommerce_db.*`.

---

## 4. Running Automated Tests (No MySQL Required)

Automated tests use `src/test/resources/application-test.properties` (H2 in-memory database in `MODE=MySQL`).

In PowerShell from `backend/`:
```powershell
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot"
.\mvnw.cmd clean verify
```

Verified suite (`34` tests):
- `OrderStatusTest` (`8`) — 6×6 status transition matrix
- `OrderServiceTransactionTest` (`8`) — multi-product orders, price snapshots, rollbacks, single-shot cancellation stock restoration, pending-order item edits, historical deletion rules
- `OrderTaxCalculationTest` (`1`) — configurable `app.tax-rate` calculation & `HALF_UP` rounding
- `ApiIntegrationTest` (`4`) — authenticated MockMvc end-to-end HTTP tests across all 5 resource controllers
- `SecurityIntegrationTest` (`13`) — BCrypt password hashing, `POST /api/auth/login` JWT issuance, invalid credentials (`401`), missing fields (`400`), malformed/tampered/expired/wrong-issuer/wrong-audience JWT rejection (`401`), non-ADMIN role rejection (`403`), protected routes (`401`), CORS preflight (`200`), and stateless logout behaviour

---

## 5. Running the Backend Server Locally

In PowerShell from `backend/`:
```powershell
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot"
$env:DB_USERNAME = "your_mysql_user"
$env:DB_PASSWORD = "your_mysql_password"
$env:ADMIN_USERNAME = "administrator"
$env:ADMIN_PASSWORD = "your_strong_admin_password"
$env:JWT_SECRET = "your_strong_random_secret_at_least_32_bytes"
.\mvnw.cmd spring-boot:run
```

API base URL: `http://localhost:8080/api`

---

## 6. REST Endpoints & Security Summary

- **Public Auth:** `POST /api/auth/login` (returns `accessToken`, `tokenType: "Bearer"`, `expiresIn`, `user: { username, role: "ADMIN" }`). Stateless JWTs expire after `JWT_EXPIRATION` seconds; client-side logout clears stored tokens (no fake server-side revocation endpoint).
- **Protected (`ROLE_ADMIN` Bearer JWT required):**
  - **Categories:** `GET/POST /api/categories`, `GET/PUT/DELETE /api/categories/{categoryId}`
  - **Products:** `GET/POST /api/products`, `GET/PUT/DELETE /api/products/{productId}`
  - **Customers:** `GET/POST /api/customers`, `GET/PUT/DELETE /api/customers/{customerId}`
  - **Orders:** `GET/POST /api/orders`, `GET/DELETE /api/orders/{orderId}`, `PATCH /api/orders/{orderId}/status`, `GET /api/orders/{orderId}/history`
  - **Pending Order Items:** `PUT/POST /api/orders/{orderId}/items`, `PATCH/DELETE /api/orders/{orderId}/items/{orderItemId}`
  - **Dashboard:** `GET /api/dashboard`

See `../docs/API_CONTRACT.md` for full payloads and `../postman/ecommerce-admin-api.postman_collection.json` for importable Postman requests.

---

## Railway Production Deployment

Live backend API: `https://backend-production-c4775b05.up.railway.app/api`

- Containerized via `backend/Dockerfile` (`eclipse-temurin:25`, `-Xmx384m`) and configured via `backend/railway.json` (`healthcheckPath: /api/dashboard`, `sleepApplication: true`).
- Connects over Railway private networking (`mysql.railway.internal:3306`) to managed Railway MySQL (`MySQL 9.7.4`, 500 MB volume).
- Live Postman/Newman verification against `postman/ecommerce-production.postman_environment.json`: **46 requests, 82 assertions, 0 failures**.
- See [../DEPLOYMENT.md](../DEPLOYMENT.md) for environment variable names and hosting limits.
