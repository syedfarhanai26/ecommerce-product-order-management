# Development Checklist

Track genuine, verified progress across all project phases.
Do not mark an item `[x]` until it has been implemented, built/tested, and manually verified.

---

## Phase 0 — Foundation & Documentation (Current Phase)
- [x] Inspect workspace and confirm repository root on `main`
- [x] Create shared folder structure (`frontend/`, `backend/`, `database/`, `postman/`, `docs/`, `screenshots/`)
- [x] Create `.gitignore` covering Java/Maven, Angular/Node, IDEs, logs, and secrets
- [x] Create `PROJECT_GUIDE.md`
- [x] Create `README.md`
- [x] Create `docs/PROJECT_REQUIREMENTS.md`
- [x] Create `docs/TEAM_WORKFLOW.md`
- [x] Create `docs/API_CONTRACT.md` (unfinished draft template)
- [x] Create `docs/DEVELOPMENT_CHECKLIST.md`
- [ ] User review of foundation files and initial commit on `main`
- [ ] Create/switch to `feature/qureshi-backend` and `feature/farhan-frontend` branches

---

## Phase 1 — Database & Backend Setup (`feature/qureshi-backend`)
- [ ] Confirm local Java, Maven, and MySQL 8 installation
- [ ] Confirm assignment details (exact field types, order status values, tax rate config)
- [ ] Initialize Spring Boot 4.x Maven project inside `backend/`
- [ ] Configure MySQL 8 connection safely (no hardcoded personal passwords committed)
- [ ] Create MySQL 8 schema & seed scripts in `database/`
- [ ] Implement JPA entities (`Category`, `Product`, `Customer`, `SalesOrder`, `OrderItem`, and status history)

---

## Phase 2 — Backend Business Logic & REST APIs (`feature/qureshi-backend`)
- [ ] Implement Category CRUD & activation/deactivation endpoints
- [ ] Implement Product CRUD, SKU uniqueness, stock validation, and historical-safe deactivation
- [ ] Implement Customer CRUD endpoints
- [ ] Implement SalesOrder creation with multiple OrderItems, `@Transactional` stock validation, and authoritative total/tax calculations
- [ ] Implement order item recalculation, cancellation stock restoration, and order status history tracking
- [ ] Finalize `docs/API_CONTRACT.md` with verified request/response examples
- [ ] Write and pass JUnit 5 tests for business rules
- [ ] Export verified Postman collection to `postman/`

---

## Phase 3 — Frontend Setup & Core Modules (`feature/farhan-frontend`)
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
- [ ] End-to-end integration testing (Angular + Spring Boot + MySQL 8)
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
