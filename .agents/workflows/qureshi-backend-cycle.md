---
description: Verify, compile, test, check database schema alignment, and document the Spring Boot backend
---

# Qureshi Backend Verification & Maintenance Cycle

Follow these steps whenever verifying or extending the backend on `feature/qureshi-backend`:

1. **Inspect Working Tree & Boundaries**
   - Run `git status --short` and confirm changes stay strictly inside `backend/`, `database/`, `postman/`, `.agents/`, and backend/shared `docs/`.
   - Confirm `frontend/` has not been modified.

2. **Check Java Runtime & Build**
   - Ensure `JAVA_HOME` points to JDK 25 (`C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot`).
   - Run `.\mvnw.cmd clean test` inside `backend/`.
   - Confirm zero compilation errors, zero test failures, and zero skipped tests on the H2 `test` profile.

3. **Verify MySQL Schema & Seed Scripts**
   - Cross-check `database/schema.sql` and `database/seed.sql` against all JPA entities (`Category`, `Customer`, `Product`, `SalesOrder`, `OrderItem`, `OrderStatusHistory`).
   - When a local MySQL 8.4 instance and safe local credentials (`DB_PASSWORD` or gitignored `application-local.properties`) are available, execute `schema.sql`, execute `seed.sql`, and start Spring Boot with `JPA_DDL_AUTO=validate`.

4. **Verify Frontend Alignment & Postman Collection**
   - Cross-check controller routes, DTO property names (`sku`, `ApiErrorResponse`, `OrderStatus`, `DashboardSummaryResponse`), and HTTP status codes against `docs/API_CONTRACT.md` and `postman/ecommerce-admin-api.postman_collection.json`.

5. **Update Backend Documentation**
   - Keep `backend/README.md`, `docs/BACKEND_ARCHITECTURE.md`, `docs/BACKEND_PROGRESS.md`, `docs/API_CONTRACT.md`, and `docs/DEVELOPMENT_CHECKLIST.md` strictly accurate to what was genuinely executed and verified.
