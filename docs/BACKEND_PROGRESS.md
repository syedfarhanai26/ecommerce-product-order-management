# Backend Progress Tracker (`feature/qureshi-backend`)

**Developer:** Mohammed Choudry Qureshi (`1BM26AI432-T`)  
**Branch:** `feature/qureshi-admin-auth` (branched from `main` `185c05e`)  
**Last Updated:** 2026-12-30

---

## Stage Status Overview

| Stage | Description | Status | Notes |
| :--- | :--- | :--- | :--- |
| Foundation | Bootstrap Spring Boot `4.0.10`, Java `25`, Maven Wrapper `3.9.11`, config, entities, repositories, DTOs, mapper, exceptions, services | **Done (Verified)** | 44 source files preserved; environment-driven MySQL config without hardcoded secrets |
| Stage 1 | Implement 5 REST controllers (`CategoryController`, `ProductController`, `CustomerController`, `OrderController`, `DashboardController`) & compile | **Done (Verified)** | `.\mvnw.cmd clean verify` succeeded (`49` main + `4` test Java files compiled under JDK 25; executable JAR packaged) |
| Stage 2 | Implement JUnit 5 & MockMvc automated test suite on H2 `test` profile | **Done (Verified)** | `21` tests executed (`ApiIntegrationTest`, `OrderStatusTest`, `OrderServiceTransactionTest`, `OrderTaxCalculationTest`) — `21` passed, `0` failed, `0` skipped |
| Stage 3 | Create MySQL 8.4 DDL & sample seed scripts (`database/schema.sql`, `database/seed.sql`, `database/README.md`) and verify against JPA entities | **Done (Verified Live)** | Matched all 6 JPA entities; Hibernate `ddl-auto=validate` passed on live `MySQL Community Server 8.4.13` (`ecommerce_db`); seeded records verified via live REST endpoints |
| Stage 4 | Align with `origin/feature/farhan-frontend`, create Postman collection & env, finalize `API_CONTRACT.md`, backend docs, and Antigravity rules/workflows | **Done (Verified Live)** | `npx.cmd newman run` executed all `46` requests (`46` test-scripts, `82` assertions) against Spring Boot `4.0.10` + MySQL `8.4.13` — `0` failed |
| Stage 5 | Implement Spring Security + Nimbus HS256 JWT admin authentication & authorization (`feature/qureshi-admin-auth`) | **Done (Verified Live)** | `.\mvnw.cmd clean verify` passed `34/34` tests (`21` business/API + `13` `SecurityIntegrationTest` specs); live JAR + MySQL `8.4` verified via `npx.cmd newman` (`54` requests, `94` assertions, `0` failed) |

---

## Verified vs. Remaining Manual Items

### Completed and Verified
- Full Spring Boot `4.0.10` build & packaging (`mvnw.cmd clean verify`, Java `25.0.5.1`).
- 21 automated JUnit 5 & MockMvc tests passing (`0` failed, `0` skipped) on H2 in `MODE=MySQL`.
- Live Spring Boot `local` profile startup (`Started EcommerceApplication in 5.325 seconds`) with `ddl-auto=validate` against live `MySQL 8.4.13` (`ecommerce_db`).
- Live MySQL persistence & all REST endpoints verified via `npx.cmd newman` (`46` requests, `82` assertions, `0` failures) plus CORS preflight (`200`, `Access-Control-Allow-Origin: http://localhost:4200`).
- Full API alignment verified read-only against Farhan's Angular models and `api/*` services on `origin/feature/farhan-frontend`.

### Remaining Manual Items
- Capture GUI screenshots into `screenshots/` (MySQL Workbench tables/records, Postman Desktop run, terminal startup, and frontend+backend integration screens).

---

## Integration & Railway Deployment Update (`integration/deployment`)

- **Integrated Deployment:** Backend deployed to Railway Free Trial (`https://backend-production-c4775b05.up.railway.app`) connected over private networking to managed Railway MySQL (`mysql:9`, verified **MySQL 9.7.4**, 500 MB persistent volume).
- **Verified Production Config:** `PORT` and `SERVER_ADDRESS=0.0.0.0` binding, strict CORS (`https://frontend-production-142a5b04.up.railway.app`), HikariCP pool bounds (`DB_POOL_MAX_SIZE=5`, `DB_POOL_MIN_IDLE=1`), `-Xmx384m` JVM cap, and `sleepApplication: true`.
- **Live Newman Verification:** `46` requests, `82` assertions, **`0` failures** against `https://backend-production-c4775b05.up.railway.app/api` using `postman/ecommerce-production.postman_environment.json`, plus persistence verified across a live backend restart.
