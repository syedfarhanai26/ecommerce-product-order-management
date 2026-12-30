# Qureshi Backend Workspace Rules

## 1. Project Identity & Scope
- **Project:** E-Commerce Product Catalogue and Order Administration System (L&T EduTech Academic Project).
- **Owner:** Mohammed Choudry Qureshi (`1BM26AI432-T`) on branch `feature/qureshi-backend`.
- **Purpose:** Internal retail administration REST API backend (NOT a public shopping storefront).

## 2. Backend Ownership & Boundaries
- **Allowed directories for Qureshi's work:** `backend/`, `database/`, `postman/`, `.agents/`, and explicitly approved docs (`docs/API_CONTRACT.md`, `docs/BACKEND_ARCHITECTURE.md`, `docs/BACKEND_PROGRESS.md`, `docs/DEVELOPMENT_CHECKLIST.md`).
- **Forbidden directories:** Never create, modify, or overwrite files in `frontend/` or Farhan's `.agents/*farhan-frontend*` files (owned by Syed Farhan on `feature/farhan-frontend`).

## 3. Architecture & Spring Boot Standards
- **Stack:** Java 25, Spring Boot `4.0.10`, Spring MVC, Spring Data JPA, Hibernate `7.2.x`, Jakarta Bean Validation, Maven Wrapper `3.9.11`, MySQL `8.4`, H2 (tests only).
- **Layered Design:** `controller` → `service` → `repository` → `entity`, with `dto` Java records, `mapper/EntityMapper`, `config/AppProperties` & `WebConfig`, `enumeration/OrderStatus`, and centralized `exception/GlobalExceptionHandler`.
- **Monetary Precision:** Always use `BigDecimal` with `RoundingMode.HALF_UP` (scale `2`). Never use `float` or `double` for prices or totals.
- **Transactional Integrity:** Multi-table order operations (`createOrder`, `updateOrderStatus`, `cancelOrder`, `replaceOrderItems`, `addOrderItem`, `updateOrderItemQuantity`, `removeOrderItem`) must run inside `@Transactional` with pessimistic row locks (`findByIdForUpdate`) sorted by ID to avoid deadlocks and prevent negative stock.

## 4. Confirmed Business Rules
- `app.tax-rate=0.00` by default (configurable via `APP_TAX_RATE` / `application-local.properties`).
- Stock is deducted immediately when creating a `PENDING` order and restored **exactly once** when transitioning to `CANCELLED`.
- Order item edits are permitted only while an order is `PENDING`.
- Referenced `Category` and `Product` records are soft-deactivated (`active = false`) instead of physically deleted; `Customer` deletion is rejected (`409 Conflict`) when historical orders exist.
- Product JSON uses lowercase `sku`.

## 5. Git & Security Rules
- Never switch branches, merge, commit automatically, push automatically, or rewrite Git history.
- Never hardcode or commit database passwords, API keys, or `application-local.properties`.
- Never claim MySQL execution or Postman runs succeeded unless actually executed and observed passing.
