# Production Deployment Guide (Railway)

## 1. Deployment Overview

The **E-Commerce Product Catalogue and Order Administration System** is deployed on **Railway** inside a dedicated project (`ecommerce-order-management`) separate from the user's pre-existing `mellow-rejoicing` project.

| Component | Service Name | Technology | Public / Internal Endpoint |
| --- | --- | --- | --- |
| Frontend UI | `frontend` | Angular 17 static SPA (`Website` edge hosting) | `https://frontend-production-142a5b04.up.railway.app` |
| Backend API | `backend` | Java 25 / Spring Boot 4.0.10 (`backend/Dockerfile`) | `https://backend-production-c4775b05.up.railway.app/api` |
| Database | `MySQL` | Managed Railway `mysql:9` (verified `MySQL 9.7.4`, 500 MB volume) | Internal private network (`mysql.railway.internal:3306`) |

> [!NOTE]
> The local development database target documented in the assignment specification is **MySQL Community Server 8.4**. Railway's managed MySQL image provisioned **MySQL 9.7.4** (`mysql:9`). Both `database/schema.sql`, `database/seed.sql`, and Hibernate `ddl-auto=validate` execute cleanly on it.

---

## 2. Hosting Plan, Quotas, and Behavior

- **Provider & Plan:** Railway Free Trial (`defaultPaymentMethodId: null`, `isTrialing: true`, 15 days remaining at deployment time, `$2.93` remaining trial credit, `$0.8711` reported usage after deployment & verification).
- **Resource Limits:** Up to 512 MB RAM per container service (`-Xmx384m` configured in `backend/Dockerfile`), 500 MB persistent MySQL volume mounted at `/var/lib/mysql`.
- **Sleep / Wake Behavior:**
  - `frontend`: Served via Railway static website edge hosting (always responsive, zero container usage).
  - `backend`: `sleepApplication: true` in `backend/railway.json` with public healthcheck path `/api/health`. When idle, the backend container sleeps to conserve free usage credits and wakes automatically on incoming HTTP requests (cold start typically takes a few seconds).
  - `MySQL`: `sleepApplication: false` with persistent volume storage so tables and records survive backend restarts and redeploys.
- **Account Co-Existence:** The pre-existing `mellow-rejoicing` project was left completely untouched.

---

## 3. Repository Deployment Configuration

| File | Purpose |
| --- | --- |
| `backend/Dockerfile` | Multi-stage Maven build (`maven:3.9-eclipse-temurin:25-noble`) + JRE runtime (`eclipse-temurin:25-jre-noble`) with `-Xmx384m` and `$PORT` binding. |
| `backend/railway.json` | Configures Railway healthcheck (`/api/health`), restart policy, and `sleepApplication: true`. |
| `backend/src/main/resources/application.properties` | Reads `PORT`, `SERVER_ADDRESS`, `DB_POOL_MAX_SIZE`, `DB_POOL_MIN_IDLE`, `app.tax-rate`, and `app.cors.allowed-origins` from environment variables. |
| `frontend/src/environments/environment.ts` | Sets production `apiBaseUrl` (`https://backend-production-c4775b05.up.railway.app/api`) and `useMockData: false`. |
| `frontend/src/_redirects` | SPA fallback rule (`/*    /index.html   200`) registered in `frontend/angular.json` assets so direct route refreshes (`/dashboard`, `/categories`, `/products`, `/customers`, `/orders`) work. |
| `postman/ecommerce-production.postman_environment.json` | Postman/Newman environment pointing `baseUrl` to `https://backend-production-c4775b05.up.railway.app/api` (no secrets stored). |

---

## 4. Environment Variables (Names Only)

Secrets and passwords are stored only in Railway service variables and never committed to Git.

### Backend Service Variables
- `PORT` (injected by Railway)
- `SERVER_ADDRESS` (`0.0.0.0`)
- `SPRING_DATASOURCE_URL` (private JDBC URL pointing to `mysql.railway.internal:3306/ecommerce_db` with `useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`)
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `SPRING_JPA_HIBERNATE_DDL_AUTO` (`validate`)
- `APP_TAX_RATE` (`0.00`)
- `APP_CORS_ALLOWED_ORIGINS` (`https://frontend-production-142a5b04.up.railway.app`)
- `DB_POOL_MAX_SIZE` (`5`)
- `DB_POOL_MIN_IDLE` (`1`)
- `ADMIN_USERNAME` (administrator sign-in username)
- `ADMIN_PASSWORD` (administrator password or BCrypt hash)
- `JWT_SECRET` (HS256 signing key, minimum 32 bytes / 256 bits)
- `JWT_EXPIRATION` (optional token TTL in seconds, defaults to `3600`)

### Frontend Build
- Uses `frontend/src/environments/environment.ts` during `npm run build:prod`, outputting static files to `frontend/dist/ecommerce-admin` (with `browser/` subfolder).

---

## 5. Database Initialization & Persistence Verification

1. `database/schema.sql` and `database/seed.sql` were imported into Railway `ecommerce_db` over a temporary MySQL TCP proxy, which was subsequently **deleted** so `MySQL` is reachable only over Railway private networking (`mysql.railway.internal:3306`).
2. All 6 required tables (`categories`, `products`, `customers`, `sales_orders`, `order_items`, `order_status_history`) and foreign-key constraints were verified present, and Hibernate schema validation passed on startup.
3. Live persistence was verified after a `backend` service restart (`railway restart --service backend -y`), confirming Order `#4` (`CANCELLED`), order status history, and stock updates remained intact in MySQL.

---

## 6. Live Verification Results

- **Postman / Newman (`ecommerce-production.postman_environment.json`):** `46` requests, `46` test scripts, `82` assertions, **`0` failures** (average response time `253 ms`).
- **Browser End-to-End Check:** Verified live frontend at `https://frontend-production-142a5b04.up.railway.app/` with zero console errors, production API indicator active (no Demo Mode banner), direct SPA route loads (`/categories`, `/products`, `/customers`, `/orders`, `/orders/4`), CRUD operations, multi-item order creation/item editing/status transition/cancellation stock restoration, soft product deactivation, `409 Conflict` duplicate SKU error alert, and `390x844` mobile layout without horizontal overflow.
- **Known Limitations:**
  - Free-trial usage credits and trial window (15 days remaining at initial deployment) require an active Railway Free/Trial allocation to stay online.
  - Because `sleepApplication: true` is enabled on the backend to preserve credits, the first API request after an idle period incurs a short cold-start delay.
