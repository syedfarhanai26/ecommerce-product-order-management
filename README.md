# E-Commerce Product Catalogue and Order Administration System

Internal retail administration web application for managing product categories, product inventory, customer records, multi-item sales orders, tax/total calculations, stock validation, and order status history.

> **L&T EduTech Academic Full-Stack Project** — Department of AIML, Semester 3, Section G

---

## Live Deployment (Railway)

| Service | URL | Stack / Hosting |
| --- | --- | --- |
| **Live Web App (Frontend)** | https://frontend-production-142a5b04.up.railway.app | Angular 17 static SPA on Railway Website edge hosting (`/* -> /index.html` fallback) |
| **Live REST API (Backend)** | https://backend-production-c4775b05.up.railway.app/api | Java 25 / Spring Boot 4.0.10 container (`sleepApplication: true`) |
| **Production Database** | Private Railway network (`mysql.railway.internal:3306`) | Managed Railway MySQL (`mysql:9`, verified `9.7.4`, 500 MB persistent volume) |

See [DEPLOYMENT.md](DEPLOYMENT.md) for hosting plan details, environment variable names, sleep/wake behavior, and live verification results.

---

## Team Members & Branch Ownership

| Developer | USN | Role | Owned Directories | Feature Branch |
| --- | --- | --- | --- | --- |
| **Syed Farhan** | `1BM26AI436-T` | Frontend & Integration | `frontend/` | `feature/farhan-frontend` (`486d15a`) |
| **Mohammed Choudry Qureshi** | `1BM26AI432-T` | Backend & Database | `backend/`, `database/`, `postman/` | `feature/qureshi-backend` (`665bdbd`) |

Both developers share `README.md`, `PROJECT_GUIDE.md`, `DEPLOYMENT.md`, `docs/`, and `screenshots/`.

---

## Technology Stack

- **Frontend:** Angular 17 (`NgModule` architecture), TypeScript, SCSS, Angular Router, HttpClient, Reactive Forms (built with isolated Node.js `v20.19.0`)
- **Backend:** Java 25, Spring Boot 4.0.10, Spring MVC, Spring Data JPA, Hibernate, Maven Wrapper 3.9.11
- **Database:** MySQL 8.4 (local development target) / Railway MySQL `9.7.4` (live production) with 6 normalized tables (`categories`, `products`, `customers`, `sales_orders`, `order_items`, `order_status_history`)
- **Testing & Tooling:** JUnit 5, Karma + Jasmine (`ChromeHeadless`), Postman + Newman CLI

---

## Repository Structure

```text
ecommerce-product-order-management/
├── .agents/                  # Workspace rules and frontend workflows
├── backend/                  # Spring Boot 4.0.10 / Java 25 REST API + Dockerfile + railway.json
├── database/                 # MySQL schema.sql and seed.sql scripts
├── docs/                     # Requirements, workflow, API contract, architecture, progress docs
├── frontend/                 # Angular 17 NgModule administrative application
├── postman/                  # Postman collection + local & production environments
├── screenshots/              # Verified live application screenshots
├── DEPLOYMENT.md             # Railway Free Trial deployment reference
├── PROJECT_GUIDE.md          # Shared project constitution and rules
└── README.md                 # Project overview and quickstart
```

---

## Local Development Setup

### 1. Database (MySQL 8.4)

```sql
CREATE DATABASE IF NOT EXISTS ecommerce_db;
```

Run `database/schema.sql` followed by `database/seed.sql` against `ecommerce_db`.

### 2. Backend (`http://localhost:8080/api`)

Configure local credentials in `backend/src/main/resources/application-local.properties` (gitignored) or environment variables (`SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`), then run:

```powershell
cd backend
.\mvnw.cmd clean verify
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

### 3. Frontend (`http://localhost:4200`)

Activate isolated Node `v20.19.0` on Windows if your global Node is outside Angular 17's supported range (`^18.13.0 || ^20.9.0`), then run:

```powershell
cd frontend
npm ci
npm run typecheck
npm run test:ci
npm run build:prod
npm start
```

> Local `npm start` uses `frontend/src/environments/environment.development.ts` (`http://localhost:8080/api`, with an optional Development Demo Mode toggle). Production builds (`npm run build:prod`) use `frontend/src/environments/environment.ts` with mock data disabled (`useMockData: false`) pointing to the live Railway backend.

---

## Verification & Evidence

- **Backend JUnit Suite:** `.\mvnw.cmd clean verify` — **21/21 tests passing**
- **Frontend Build & Unit Tests:** `npm run typecheck`, `npm run build:prod` (`373.53 kB`), `npm run test:ci` (**16/16 passing** in `ChromeHeadless`)
- **Live API Suite (Newman vs Railway):** `46` requests, `82` assertions, **`0` failures** (`postman/ecommerce-admin-api.postman_collection.json` + `postman/ecommerce-production.postman_environment.json`)
- **Captured Live Screenshots (`screenshots/`):**
  - `screenshots/01-production-dashboard.png` — Live production dashboard metrics and status breakdown
  - `screenshots/02-products-catalogue.png` — Product catalogue listing and filtering
  - `screenshots/03-order-create-multi-item.png` — Multi-item order creation with live calculations
  - `screenshots/04-order-detail-history-cancelled.png` — Order detail, status history, and cancellation state
  - `screenshots/05-orders-list.png` — Orders list synced with MySQL

See [docs/API_CONTRACT.md](docs/API_CONTRACT.md) and [docs/DEVELOPMENT_CHECKLIST.md](docs/DEVELOPMENT_CHECKLIST.md) for detailed endpoint contracts and progress status.
