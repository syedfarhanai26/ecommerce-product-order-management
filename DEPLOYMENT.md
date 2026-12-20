# Deployment Guide — E-Commerce Product Catalogue and Order Administration System

**Integration Branch:** `integration/deployment`  
**Original Feature Branches (Preserved):**
- `feature/farhan-frontend` (`486d15a`) — Angular 17 Frontend (Syed Farhan)
- `feature/qureshi-backend` (`cce66fe`, `665bdbd`) — Spring Boot `4.0.10` Backend, MySQL `8.4` Schema/Seed & Postman (Mohammed Choudry Qureshi)

---

## 1. Hosting Decision & Free-Tier Architecture

Railway's Free plan allows **1 project** and is already occupied by the team's existing **Bengaluru Transit** project. To keep Bengaluru Transit untouched and avoid paid upgrades, this project uses a **100% zero-card, genuinely free hosting stack**:

| Layer | Technology | Selected Free Provider | Free-Tier Limits & Behavior |
| :--- | :--- | :--- | :--- |
| **Frontend (SPA)** | Angular `17.3.12` (`dist/ecommerce-admin/browser`) | **Cloudflare Pages Free** | Unlimited static bandwidth, 500 builds/month, automatic HTTPS (`*.pages.dev`), automatic SPA routing fallback (no `404.html`), no credit card required |
| **Backend (API)** | Java `25`, Spring Boot `4.0.10` (`backend/Dockerfile`) | **Render Free Web Service** | 512 MB RAM, 750 free instance hours/month, HTTPS (`*.onrender.com`), no credit card required; sleeps after 15 minutes of inactivity (~45–60s cold-start wake) |
| **Database** | **Native MySQL 8.4 LTS** (`ecommerce_db`) | **Raff Technologies Free Managed MySQL 8.4** *(or compatible MySQL 8.4 host)* | 2 GB NVMe storage, 0.5 vCPU, 512 MB RAM, 20 max connections, public TLS, nightly backups, no credit card required; pauses only after 7 days of zero connections (data preserved) |

> *Alternative Note:* Oracle Cloud Infrastructure (OCI) Always Free + MySQL HeatWave Always Free (50 GB) requires credit/debit card identity verification at signup and is only used if explicitly approved.

---

## 2. Production URLs *(Pending Cloud Provisioning)*

- **Public Frontend URL:** *(Pending Cloudflare Pages deployment)*
- **Public Backend URL:** *(Pending Render Web Service deployment)*
- **Public API Base URL:** *(Pending Render deployment — `<backend-url>/api`)*

---

## 3. Environment Variables (Names Only — Never Commit Secrets)

### Backend (`render.yaml` / Service Environment)
| Variable | Default / Example Value | Purpose |
| :--- | :--- | :--- |
| `PORT` | `8080` | Injected HTTP port (`server.address=0.0.0.0`) |
| `DB_URL` | `jdbc:mysql://<host>:3306/<db>?sslMode=REQUIRED&serverTimezone=UTC` | Remote MySQL 8.4 TLS JDBC URL |
| `DB_USERNAME` | *(provider-assigned username)* | Database username |
| `DB_PASSWORD` | *(provider-assigned secret)* | Database password |
| `JPA_DDL_AUTO` | `validate` | Hibernate validates schema against `database/schema.sql` |
| `JPA_SHOW_SQL` | `false` | Suppress verbose SQL logging in production |
| `APP_TAX_RATE` | `0.00` | Configurable decimal tax rate (`0.00` unless updated) |
| `APP_LOW_STOCK_THRESHOLD` | `10` | Active product stock alert threshold |
| `APP_CORS_ALLOWED_ORIGINS` | `https://<your-pages-domain>.pages.dev` | Strict HTTPS origin for Angular frontend (no wildcard `*`) |
| `DB_POOL_MAX_SIZE` | `5` | HikariCP max pool size (safe under 20-connection free limit) |
| `DB_POOL_MIN_IDLE` | `1` | HikariCP min idle connections |

---

## 4. Database Initialization (`MySQL 8.4`)

Before starting the backend in production (`JPA_DDL_AUTO=validate`), initialize the remote MySQL 8.4 database using:
1. [`database/schema.sql`](database/schema.sql) — Creates all 6 tables (`categories`, `customers`, `products`, `sales_orders`, `order_items`, `order_status_history`), foreign keys, and `CHECK` constraints.
   > *Managed DB Note:* If your managed MySQL provider assigns a specific database name instead of `ecommerce_db`, select that database (`USE <assigned_db>;`) before executing the `CREATE TABLE` statements, and adjust `DB_URL` accordingly.
2. [`database/seed.sql`](database/seed.sql) — Idempotently loads initial sample records (5 categories, 5 customers, 10 products, 3 orders, 5 order items, 5 status history entries).

---

## 5. Build & Verification Commands

### Backend (Java 25 + Maven Wrapper 3.9.11)
```powershell
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot"
cd backend
.\mvnw.cmd clean verify
```
Docker image build (used by `render.yaml` / `backend/Dockerfile`):
- Builder stage: `eclipse-temurin:25-jdk-noble`
- Runtime stage: `eclipse-temurin:25-jre-noble` with `-XX:+UseContainerSupport -XX:MaxRAMPercentage=70.0 -XX:+ExitOnOutOfMemoryError`

### Frontend (Angular 17 + Isolated Node `v20.19.0`)
```powershell
$env:PATH = "C:\Users\Syed Farhan\.tools\node-v20.19.0-win-x64;$env:PATH"
cd frontend
npm ci
npm run typecheck
npm run build:prod
npm run test:ci
```
- **Cloudflare Pages Build Command:** `npm ci && npm run build:prod`
- **Cloudflare Pages Root Directory:** `frontend`
- **Cloudflare Pages Build Output Directory:** `dist/ecommerce-admin/browser`
- **Production Demo Mode Rule:** In `frontend/src/environments/environment.ts` (`production: true`), `useMockData` is `false` and the Demo Mode UI toggle/banner are disabled.

---

## 6. Known Limitations & Sleep Behavior

1. **Render Free Cold Starts:** After 15 minutes of inactivity, the Spring Boot container spins down; the first request wakes it in ~45–60 seconds (`ApiErrorInterceptor` displays a helpful retry message if a request times out during wakeup).
2. **Raff Technologies 7-Day Pause:** Free MySQL 8.4 pauses only after 7 consecutive days with zero connections; data remains persisted and resumes on wake.
3. **512 MB Container RAM:** JVM heap is capped via `-XX:MaxRAMPercentage=70.0` and HikariCP is capped at `5` connections to prevent out-of-memory kills.
