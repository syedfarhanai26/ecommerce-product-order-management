# Farhan Frontend Workspace Rules

## 1. Project Identity & Scope
- **Project:** E-Commerce Product Catalogue and Order Administration System (L&T EduTech Academic Project).
- **Owner:** Syed Farhan (`1BM26AI436-T`) on branch `feature/farhan-frontend`.
- **Purpose:** Internal retail administration web application (NOT a public shopping storefront).

## 2. Frontend Ownership & Boundaries
- **Allowed directories for Farhan's code:** `frontend/`, `.agents/`, and explicitly approved shared docs (`docs/API_CONTRACT.md`, `docs/FRONTEND_ARCHITECTURE.md`, `docs/FRONTEND_PROGRESS.md`, `docs/DEVELOPMENT_CHECKLIST.md`, `README.md` frontend sections).
- **Forbidden directories:** Never create, modify, or overwrite files in `backend/`, `database/`, or `postman/` (owned by Mohammed Choudry Qureshi on `feature/qureshi-backend`).

## 3. Architecture & Angular Coding Standards
- **Framework:** Angular 17 with **module-based (`NgModule`) architecture** (`AppModule`, `AppRoutingModule`, `CoreModule`, `SharedModule`, and lazy-loaded feature modules: `DashboardModule`, `CategoriesModule`, `ProductsModule`, `CustomersModule`, `OrdersModule`).
- **Runtime compatibility:** Must run and build under a compatible Node.js runtime (`^18.13.0` or `^20.9.0`, e.g., isolated Node `v20.19.0`). Never force-install or claim passing builds under Node 26.
- **Forms & Validation:** Use Angular Reactive Forms (`FormBuilder`, `FormGroup`, `FormArray`, `Validators`) with explicit error messages and duplicate-submission guards (`isSubmitting`).
- **Code Quality:** Keep components focused on UI state and presentation; keep HTTP calls and state mapping inside dedicated services (`CategoryService`, `ProductService`, `CustomerService`, `OrderService`, `DashboardService`); use strongly typed TypeScript interfaces/models.
- **Design:** Clean SaaS admin UI (structured sidebar, top header, light neutral background, clean tables, restrained color usage, no dead buttons or placeholder screens).

## 4. API Integration & Development Mock Rules
- **Configurable API URL:** Base URL `http://localhost:8080/api` configured via `src/environments/`.
- **Adaptable DTOs:** Map backend DTOs cleanly in services/adapters; document all assumptions in `docs/API_CONTRACT.md`.
- **Explicit Demo/Mock Mode:** Mock data mode must be configurable, isolated from real `HttpClient` services, clearly badged in the UI as a development/demo mode, and never presented as MySQL-persisted data.
- **Backend Authority:** Frontend order totals and stock checks are previews only; backend calculations and stock validation are authoritative.

## 5. Git & Safety Rules
- Never switch branches, commit automatically, push automatically, or rewrite Git history.
- Never commit secrets, passwords, or `.env` files.
- Always inspect existing files before editing shared documentation.

## 6. Testing & Documentation Expectations
- Maintain meaningful unit/component/service tests runnable via `npm test` (`ng test`) and verify production builds via `npm run build` (`ng build`).
- Never claim a build or test passed unless it was actually executed and observed passing under the compatible runtime.
- Keep `frontend/README.md`, `docs/FRONTEND_ARCHITECTURE.md`, and `docs/FRONTEND_PROGRESS.md` synchronized with real implemented code.
