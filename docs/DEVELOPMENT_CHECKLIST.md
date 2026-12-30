# Development Checklist

Track genuine, verified progress across all project phases.
Do not mark an item `[x]` until it has been implemented, built/tested, and manually verified.

---

## Phase 0 — Foundation & Documentation
- [x] Inspect workspace and confirm repository root on `main`
- [x] Create shared folder structure (`frontend/`, `backend/`, `database/`, `postman/`, `docs/`, `screenshots/`)
- [x] Create `.gitignore` covering Java/Maven, Angular/Node, IDEs, logs, and secrets
- [x] Create `PROJECT_GUIDE.md`
- [x] Create `README.md`
- [x] Create `docs/PROJECT_REQUIREMENTS.md`
- [x] Create `docs/TEAM_WORKFLOW.md`
- [x] Create `docs/API_CONTRACT.md` (draft template, later finalized for backend)
- [x] Create `docs/DEVELOPMENT_CHECKLIST.md`
- [x] User review of foundation files and initial commit on `main` (`1fa2f17`)
- [x] Create/switch to `feature/qureshi-backend` and `feature/farhan-frontend` branches

---

## Phase 1 — Database & Backend Setup (`feature/qureshi-backend`)
- [x] Confirm local Java (`OpenJDK 25.0.5.1`), Maven Wrapper (`3.9.11`), and MySQL `8.4` binaries installed
- [x] Confirm backend business decisions (`app.tax-rate=0.00`, immediate stock deduction at `PENDING`, restore stock once at `CANCELLED`, lowercase `sku`, 6 `OrderStatus` values)
- [x] Initialize Spring Boot `4.0.10` Maven project inside `backend/`
- [x] Configure MySQL `8.4` connection safely via environment variables & `application-local.properties.example` (no hardcoded personal passwords committed)
- [x] Create MySQL `8.4` schema & seed scripts in `database/` (`schema.sql`, `seed.sql` — statically verified against JPA entities)
- [x] Implement JPA entities (`Category`, `Product`, `Customer`, `SalesOrder`, `OrderItem`, and `OrderStatusHistory`)
- [x] Execute `database/schema.sql` and `database/seed.sql` against running local MySQL `8.4` Server (`MySQL 8.4.13` `ecommerce_db` validated via Hibernate `ddl-auto=validate` and live seed queries)

---

## Phase 2 — Backend Business Logic & REST APIs (`feature/qureshi-backend`)
- [x] Implement Category CRUD & historical-safe deactivation endpoints (`CategoryController`, `CategoryService`)
- [x] Implement Product CRUD, SKU uniqueness, stock validation, and historical-safe deactivation (`ProductController`, `ProductService`)
- [x] Implement Customer CRUD & historical-order delete protection (`CustomerController`, `CustomerService`)
- [x] Implement SalesOrder creation with multiple OrderItems, `@Transactional` stock validation, and authoritative total/tax calculations (`OrderController`, `OrderService`)
- [x] Implement order item recalculation, cancellation stock restoration, order status history tracking, and Dashboard summary endpoint (`DashboardController`, `DashboardService`)
- [x] Finalize `docs/API_CONTRACT.md` with verified request/response examples and HTTP status codes
- [x] Write and pass JUnit 5 & MockMvc tests (`21` passed, `0` failed, `0` skipped on H2 `test` profile)
- [x] Create Postman collection and environment template in `postman/` (`ecommerce-admin-api.postman_collection.json`, `ecommerce-local.postman_environment.json`)
- [x] Execute live Postman collection run against Spring Boot + MySQL `8.4` (`npx.cmd newman`: `46` requests, `82` assertions, `0` failures)
- [x] Implement Spring Security + OAuth2 Resource Server Nimbus HS256 JWT admin authentication (`POST /api/auth/login`, BCrypt password verification, `ROLE_ADMIN` enforcement across `/api/dashboard/**`, `/api/categories/**`, `/api/products/**`, `/api/customers/**`, `/api/orders/**`, `401`/`403` `ApiErrorResponse` handlers)
- [x] Pass full Spring Security + business JUnit 5 & MockMvc suite (`.\mvnw.cmd clean verify`: `34` passed, `0` failed, `0` skipped)
- [x] Update Postman collection (`0. Authentication & Security` folder with `401`/`400`/`200` + Bearer token capture) and `.env.example` placeholders without committing secrets
- [x] Execute live Newman/Postman run (`54` requests, `94` assertions, `0` failures) against packaged Spring Boot JAR + local MySQL `8.4` with JWT auth enabled
- [ ] Run combined live Angular (`feature/farhan-admin-auth`) + authenticated Spring Boot integration & update Railway env vars / `healthcheckPath` before deploying `feature/qureshi-admin-auth`

---

## Phase 3 — Frontend Setup & Core Modules (`feature/farhan-frontend`)
- [x] Confirm Node.js and Angular CLI 17 installation (isolated Node `v20.19.0` configured without altering global Node `v26.15.1`)
- [x] Initialize module-based Angular 17 application inside `frontend/`
- [x] Set up Angular Router, main layout shell/navigation, and `HttpClient` services
- [x] Build Dashboard page (wired to `DashboardService`; currently verified in Demo Mock Mode, pending live backend)
- [x] Build Category management views (List, Create, Edit, Detail, Toggle/Deactivate)
- [x] Build Product Catalogue views (List, Create, Edit, Detail, Stock/Active filters)
- [x] Build Customer management views (List, Create, Edit, Detail)
- [x] Build Order management views (List, Create multi-item order with live preview, Detail, Status transitions/Cancel, Status history)
- [x] Verify Reactive Forms validation, production `ng build`, and `ng test` (`ChromeHeadless`: 15/15 passing)
- [x] Verify live backend error display and persistence against Spring Boot API (`https://backend-production-c4775b05.up.railway.app/api`)

---

## Phase 4 — Integration, Testing & Assignment Evidence (`main`)
- [x] End-to-end integration testing (Angular + Spring Boot + Railway MySQL 9.7.4; local backend verified on MySQL 8.4)
- [~] Verify all 8 assignment evidence items and save screenshots in `screenshots/`:
  - [ ] 1. Project setup & folder structure
  - [x] 2. Dashboard (`screenshots/01-production-dashboard.png`)
  - [x] 3. Create operation (`screenshots/03-order-create-multi-item.png`)
  - [x] 4. Read/list operation (`screenshots/02-products-catalogue.png`, `screenshots/05-orders-list.png`)
  - [x] 5. Update operation (`screenshots/04-order-detail-history-cancelled.png` — pending item update + status transition)
  - [x] 6. Delete / status operation (`screenshots/04-order-detail-history-cancelled.png` — status transition & cancellation)
  - [ ] 7. Postman API testing (Newman 46/46 verified via CLI; screenshot optional/pending)
  - [ ] 8. MySQL tables, records, and relationships (SQL verified via CLI; Workbench screenshot optional/pending)
- [~] Finalize `README.md` setup instructions and PR merges into `main` (`README.md` updated on `integration/deployment`; PR into `main` pending review/merge)
