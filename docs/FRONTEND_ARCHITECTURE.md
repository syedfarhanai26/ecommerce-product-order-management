# Frontend Architecture (`feature/farhan-frontend`)

**Framework:** Angular `17.3.x` (`NgModule`-based architecture)  
**Target Domain:** Internal Retail Operations, Catalogue, and Order Administration

---

## 1. Architectural Pattern

The frontend follows a layered, modular Angular architecture:

1. **`CoreModule` (Singleton Services, Models & Interceptors)**
   - Imported once in `AppModule` (enforced by `@Optional() @SkipSelf()` constructor guard).
   - Holds `AppConfigService`, `ApiErrorInterceptor`, strongly typed domain models + DTO mappers (`core/models/`), real `HttpClient` services (`core/services/api/`), isolated mock services (`core/services/mock/`), and facade services (`core/services/`).
2. **`SharedModule` (Reusable UI Primitives)**
   - Provides `PageHeaderComponent`, `StatCardComponent`, `StatusBadgeComponent`, `StateBannerComponent`, and `ConfirmDialogComponent`, along with `CommonModule`, `FormsModule`, `ReactiveFormsModule`, and `RouterModule`.
3. **Layout Shell (`AdminLayoutComponent`)**
   - Provides the left navigation sidebar, top header bar, explicit Development Demo Mode indicator + mode switch, and `<router-outlet>`.
4. **Lazy-Loaded Feature Modules (`features/`)**
   - `DashboardModule` (`/dashboard`)
   - `CategoriesModule` (`/categories`)
   - `ProductsModule` (`/products`)
   - `CustomersModule` (`/customers`)
   - `OrdersModule` (`/orders`)

---

## 2. Decoupled API vs. Demo Mock Strategy

```text
Feature Component
   │ injects
   ▼
Facade Service (e.g., OrderService)
   ├── [useMockData = false] ──▶ OrderApiService (HttpClient -> http://localhost:8080/api/orders)
   └── [useMockData = true]  ──▶ MockOrderService (MockDataStoreService in-memory only)
```

- **Why this matters:** Switching from Development Demo Mode to Qureshi's Spring Boot backend requires **zero changes** to page components or feature modules.
- **DTO Adaptability:** `mapCategoryFromDto`, `mapProductFromDto` (supports both `sku` and `SKU`), `mapCustomerFromDto`, and `mapOrderFromDto` normalize slightly varying backend property shapes in one place.

---

## 3. Business Validation & Backend Authority

- **Reactive Forms Validation:** Required checks, positive unit prices (`> 0`), non-negative integer stock quantities (`>= 0`), SKU format (`^[A-Za-z0-9_-]{2,50}$`), email validation, phone format, duplicate product prevention in order creation, and `isSubmitting` duplicate-submission guards.
- **Authoritative Backend Rule:** Order line totals, subtotal, tax (`defaultTaxRate` configurable in `environments/`), grand total, stock validation, stock restoration on cancellation, and status history persistence are **previewed only** in Demo Mode; the Spring Boot + MySQL backend remains the sole authority in production/integration.
