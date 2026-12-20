# Frontend — E-Commerce Product Catalogue & Order Administration System

Internal retail operations administration frontend built with **Angular 17** (`NgModule`-based architecture), TypeScript, Reactive Forms, Angular Router, and `HttpClient`.

- **Developer:** Syed Farhan (`1BM26AI436-T`)
- **Branch:** `feature/farhan-frontend`
- **Angular Version:** `17.3.x` (`@angular/core`, `@angular/cli ~17.3.17`)

---

## 1. Runtime Requirements & Isolated Node `v20.19.0` Setup

Angular 17 officially supports **Node.js `^18.13.0` or `^20.9.0`**.  
If your machine has a newer global Node.js version (such as `v26.15.1`), **do not** run Angular 17 under Node 26 and **do not** downgrade your global Node installation.

Instead, an isolated portable Node.js `v20.19.0` runtime is stored at:
```text
C:\Users\Syed Farhan\.tools\node-v20.19.0-win-x64
```

### How to Activate the Isolated Runtime (Current Terminal Session Only)
In PowerShell inside `frontend/`:
```powershell
$env:PATH = "C:\Users\Syed Farhan\.tools\node-v20.19.0-win-x64;$env:PATH"
node -v   # Should print v20.19.0
npm -v    # Should print 10.8.2
```

### How to Deactivate the Isolated Runtime
Because `$env:PATH` is changed **only for that single PowerShell window**, simply **close the terminal** or open a new PowerShell window to return to your default global `node -v` (`v26.15.1`).  
If you want to revert within the same PowerShell session without closing it:
```powershell
$env:PATH = ($env:PATH -split ';' | Where-Object { $_ -ne 'C:\Users\Syed Farhan\.tools\node-v20.19.0-win-x64' }) -join ';'
node -v   # Prints v26.15.1 again
```

---

## 2. Installation & Running the Frontend

After activating the isolated Node `v20.19.0` runtime in your PowerShell session:

```powershell
cd frontend
npm install
npm start
```
Then open `http://localhost:4200/` in your browser.

### Available npm Scripts

| Command | Purpose |
| :--- | :--- |
| `npm start` | Starts Angular dev server (`development` config — Demo Mock Mode enabled by default) |
| `npm run typecheck` | Runs strict TypeScript compiler check (`tsc --noEmit -p tsconfig.app.json`) |
| `npm run build` | Builds the production bundle into `frontend/dist/ecommerce-admin` |
| `npm run build:prod` | Explicit production build |
| `npm test` | Runs Karma + Jasmine unit tests in watch mode |
| `npm run test:ci` | Runs Karma + Jasmine tests once in headless Chrome (`ChromeHeadless`) |

---

## 3. Project Structure

```text
frontend/src/
├── environments/
│   ├── environment.ts              # Production defaults (useMockData: false)
│   └── environment.development.ts  # Local dev defaults (useMockData: true)
├── app/
│   ├── core/
│   │   ├── config/                 # AppConfigService (API URL, mock toggle, tax rate)
│   │   ├── interceptors/           # ApiErrorInterceptor
│   │   ├── models/                 # Typed domain models & DTO mappers
│   │   ├── services/
│   │   │   ├── api/                # Real HttpClient services (Spring Boot endpoints)
│   │   │   ├── mock/               # Isolated in-memory development mock services
│   │   │   └── *.service.ts        # Facade services used by components
│   │   └── core.module.ts
│   ├── shared/
│   │   ├── components/             # PageHeader, StatCard, StatusBadge, StateBanner, ConfirmDialog
│   │   └── shared.module.ts
│   ├── layout/
│   │   └── admin-layout.component.*# Sidebar, topbar, Demo Mode banner, router-outlet
│   ├── features/
│   │   ├── dashboard/              # Operations dashboard (KPIs, status summary, recent orders, low stock)
│   │   ├── categories/             # Category list, create/edit form, detail view
│   │   ├── products/               # Product list, create/edit form, detail view
│   │   ├── customers/              # Customer list, create/edit form, detail view
│   │   └── orders/                 # Order list, multi-item order creation, detail & status history
│   ├── app-routing.module.ts       # Lazy-loaded feature routes
│   ├── app.module.ts
│   └── app.component.ts
└── styles.scss                     # Shared SaaS admin design system
```

---

## 4. Routing Map

| Route | Module | Purpose |
| :--- | :--- | :--- |
| `/dashboard` | `DashboardModule` | KPI cards, sales summary, order status breakdown, recent orders, low-stock overview |
| `/categories` | `CategoriesModule` | Search/filter categories and deactivate/delete |
| `/categories/new` | `CategoriesModule` | Create category form |
| `/categories/:id` | `CategoriesModule` | Category details and linked products |
| `/categories/:id/edit` | `CategoriesModule` | Edit category form |
| `/products` | `ProductsModule` | Search, category filter, stock/status filters |
| `/products/new` | `ProductsModule` | Create product form |
| `/products/:id` | `ProductsModule` | Product details |
| `/products/:id/edit` | `ProductsModule` | Edit product form |
| `/customers` | `CustomersModule` | Searchable customer directory |
| `/customers/new` | `CustomersModule` | Create customer form |
| `/customers/:id` | `CustomersModule` | Customer details and order history |
| `/customers/:id/edit` | `CustomersModule` | Edit customer form |
| `/orders` | `OrdersModule` | Orders list with status filter |
| `/orders/new` | `OrdersModule` | Multi-item order creation with live preview |
| `/orders/:id` | `OrdersModule` | Order details, items, status updates/cancellation, and status history |

---

## 5. Reusable Components (`SharedModule`)

- `PageHeaderComponent` (`app-page-header`) — Consistent title, eyebrow, subtitle, and action buttons.
- `StatCardComponent` (`app-stat-card`) — KPI metric card with optional hint and accent tone.
- `StatusBadgeComponent` (`app-status-badge`) — Consistent pill badges for entity and order statuses.
- `StateBannerComponent` (`app-state-banner`) — Unified loading spinner, error alert with retry, success alert, and empty state.
- `ConfirmDialogComponent` (`app-confirm-dialog`) — Confirmation modal with optional staff remarks field.

---

## 6. Services & API Configuration

Components inject only facade services (`CategoryService`, `ProductService`, `CustomerService`, `OrderService`, `DashboardService`).  
Each facade delegates to either:
- **Real `HttpClient` services** (`core/services/api/*`) targeting `http://localhost:8080/api`, OR
- **Isolated Demo Mock services** (`core/services/mock/*`) backed by `MockDataStoreService`.

When Demo Mock Mode is active, the top bar displays a **Demo Mock Mode (In-Memory)** pill and banner explicitly stating that records are temporary and **not** saved to MySQL. You can switch to Live API mode using the header button or by setting `useMockData: false` in `src/environments/environment.development.ts`.

---

## 7. Testing

Unit and component tests are written with Jasmine and run via Karma:
```powershell
npm run test:ci
```
Covered specs include `AppComponent`, `AppRoutingModule`, `ProductApiService`, `OrderApiService`, `MockOrderService`, `CategoryListPageComponent`, `ProductFormPageComponent`, and `OrderCreatePageComponent`.
