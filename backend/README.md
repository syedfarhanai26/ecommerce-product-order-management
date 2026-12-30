# E-Commerce Product Catalogue & Order Administration — Backend

Spring Boot `4.0.10` (Java `25`) REST API backend developed by **Mohammed Choudry Qureshi** (`feature/qureshi-backend`) for the L&T EduTech internal retail administration application.

---

## 1. Tech Stack

- **Java:** JDK 25
- **Framework:** Spring Boot `4.0.10` (Spring Web MVC, Spring Data JPA, Hibernate `7.2.x`, Jakarta Validation)
- **Build Tool:** Maven Wrapper `3.9.11` (`mvnw.cmd` / `mvnw`)
- **Database:** MySQL `8.4` LTS (runtime), H2 in-memory MySQL mode (automated JUnit 5 tests)
- **Testing:** JUnit 5, Spring Boot Test, MockMvc, AssertJ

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
.\mvnw.cmd clean test
```

Verified suite (`21` tests):
- `OrderStatusTest` — 6×6 status transition matrix
- `OrderServiceTransactionTest` — multi-product orders, price snapshots, rollbacks, single-shot cancellation stock restoration, pending-order item edits, historical deletion rules
- `OrderTaxCalculationTest` — configurable `app.tax-rate` calculation & `HALF_UP` rounding
- `ApiIntegrationTest` — MockMvc end-to-end HTTP tests across all 5 controllers

---

## 5. Running the Backend Server Locally

In PowerShell from `backend/`:
```powershell
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot"
$env:DB_USERNAME = "your_mysql_user"
$env:DB_PASSWORD = "your_mysql_password"
.\mvnw.cmd spring-boot:run
```

API base URL: `http://localhost:8080/api`

---

## 6. REST Endpoints Summary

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
