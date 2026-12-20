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

---

## Phase 3 — Frontend Setup & Core Modules (`feature/farhan-frontend`)
*(Tracked separately on Syed Farhan's `feature/farhan-frontend` branch)*
- [ ] Confirm Node.js and Angular CLI 17 installation
- [ ] Initialize module-based Angular 17 application inside `frontend/`
- [ ] Set up Angular Router, main layout shell/navigation, and `HttpClient` services
- [ ] Build Dashboard page connected to real backend data
- [ ] Build Category management views (List, Create, Edit, Toggle Active)
- [ ] Build Product Catalogue views (List, Create, Edit, Stock/Active controls)
- [ ] Build Customer management views (List, Create, Edit)
- [ ] Build Order management views (Create order with multi-items & live preview, Order detail, Edit items, Update status/Cancel, Status history timeline)
- [ ] Verify Reactive Forms validation and backend error display across all screens

---

## Phase 4 — Integration, Testing & Assignment Evidence (`main`)
- [ ] End-to-end integration testing (Angular + Spring Boot + MySQL 8.4)
- [ ] Verify all 8 assignment evidence items and save screenshots in `screenshots/`:
  - [ ] 1. Project setup & folder structure
  - [ ] 2. Dashboard
  - [ ] 3. Create operation
  - [ ] 4. Read/list operation
  - [ ] 5. Update operation
  - [ ] 6. Delete / status operation
  - [ ] 7. Postman API testing
  - [ ] 8. MySQL tables, records, and relationships
- [ ] Finalize `README.md` setup instructions and PR merges into `main`
