# PROJECT_GUIDE.md — Master Shared Project Guide

> **Always read this file at the start of a new development session.**
> It defines the shared rules, architecture, team boundaries, and quality standards for this project.

---

## 1. Project Identity

- **Project Name:** E-Commerce Product Catalogue and Order Administration System
- **Academic Track:** L&T EduTech Assignment
- **Department / Semester / Section:** AIML — Semester 3 — Section G
- **Team Members:**
  1. **Syed Farhan** (`1BM26AI436-T`) — Frontend Developer
  2. **Mohammed Choudry Qureshi** (`1BM26AI432-T`) — Backend Developer
- **GitHub Repository:** `https://github.com/syedfarhanai26/ecommerce-product-order-management`

---

## 2. Official Project Objective

Small retail businesses often maintain product information, categories, customers, orders, and order items manually across multiple channels, leading to inconsistent product details, incorrect stock quantities, and poor order-status visibility.

This project is an **internal administration application** (not a public-facing shopping storefront) providing a centralized solution for:

1. Product category management
2. Product catalogue management
3. Customer management
4. Order creation with multiple order items
5. Order total calculations
6. Stock validation
7. Order status and status history tracking

**Target Users:**
- Retail operations staff
- Catalogue managers
- Order fulfilment executives
- Customer service staff

---

## 3. Mandatory Technology Stack

Do **not** silently substitute alternative stacks (such as React, Node.js, Firebase, or MongoDB).

| Layer | Mandatory Technologies |
| :--- | :--- |
| **Frontend** | Angular 17, TypeScript, HTML, CSS/SCSS, Angular Router, Angular `HttpClient`, Angular Reactive Forms, **Module-based architecture** (`NgModule`, not standalone-only by default unless explicitly decided) |
| **Backend** | Java, Spring Boot 4.x, Spring MVC, Spring Data JPA, Hibernate, Maven, RESTful APIs |
| **Database** | MySQL 8 (relational schema with primary keys and foreign keys) |
| **Tooling & Testing** | Git, GitHub, Postman, JUnit 5 |

---

## 4. Required Data Entities & Relationships

The database and backend must contain these **five core persistent entities** (plus any supporting status-history table/entity required by the status-history rule):

1. **`Category`** — `categoryId`, `categoryName`, `description`, `active`
2. **`Product`** — `productId`, `productName`, `SKU`, `categoryId`, `unitPrice`, `stockQuantity`, `active`
3. **`Customer`** — `customerId`, `customerName`, `email`, `phone`, `address`
4. **`SalesOrder`** — `orderId`, `customerId`, `orderDate`, `status`, `subtotal`, `taxAmount`, `grandTotal`
5. **`OrderItem`** — `orderItemId`, `orderId`, `productId`, `quantity`, `unitPrice`, `lineTotal`

**Relationships:**
- One `Category` has many `Products` (`1 : N`)
- One `Customer` has many `SalesOrders` (`1 : N`)
- One `SalesOrder` has many `OrderItems` (`1 : N`)
- One `Product` can appear in many `OrderItems` (`1 : N`)

> **Authoritative Rule:** Treat the official assignment's exact field specifications as authoritative wherever they are more specific than the summary above.

---

## 5. Non-Negotiable Business Rules

1. **Valid quantities and prices:** Reject zero/negative quantities and negative prices.
2. **Stock validation before confirmation:** An order cannot be confirmed unless sufficient `stockQuantity` exists for every requested product.
3. **No negative inventory:** `stockQuantity` must never drop below `0`.
4. **Line-total calculation:** `lineTotal = quantity * unitPrice`.
5. **Order total calculation:** `subtotal`, `taxAmount`, and `grandTotal` must be calculated accurately and recalculated whenever order items change.
6. **Backend is the source of truth:** Frontend calculations are for immediate UI preview only; the backend must validate and compute authoritative totals and stock updates.
7. **Configurable tax rate:** Do **not** hardcode or guess an unspecified tax percentage. Document the tax configuration (e.g., in `application.properties` / configuration service) so it is easy to inspect and change.
8. **Cancellation stock handling:** Cancelling an order that previously reserved/deducted stock must restore stock appropriately.
9. **Protect historical order references:** Deleting or deactivating a product must never break existing/historical `OrderItem` records (prefer soft delete / `active = false` or strict foreign-key protection with archiving).
10. **Order status history:** Maintain a traceable history of order status changes (not just the latest status field).
11. **Transactional consistency:** Multi-step database changes (creating an order, saving items, deducting stock, recording status history) must execute inside database transactions (`@Transactional`) so partial failures roll back cleanly.

---

## 6. Team Responsibilities & Branch Ownership

| Developer | Branch | Owns | Must NOT Do |
| :--- | :--- | :--- | :--- |
| **Syed Farhan** | `feature/farhan-frontend` | Angular 17 app, dashboard, routing, Category/Product/Customer/Order UIs, Reactive Forms validation, API integration, UI testing | **NEVER** commit backend Java/Spring/SQL implementation to Farhan's frontend branch |
| **Mohammed Choudry Qureshi** | `feature/qureshi-backend` | Spring Boot 4.x app, MySQL 8 schema, entities, repositories, services, controllers, REST APIs, business rules, JUnit 5 & Postman tests, backend docs | **NEVER** commit frontend Angular/UI implementation to Qureshi's backend branch |

- **`main` branch:** Stable, integrated code only. Changes enter `main` via Pull Requests reviewed by the team.

---

## 7. Git & Security Rules

- Use meaningful commit messages describing genuine completed work.
- Never fabricate commit dates, authors, or development history.
- Never overwrite the other developer's code without coordination.
- **NEVER commit passwords, API keys, or personal database credentials.** Use environment variables or local gitignored config files (`application-local.properties`, `.env`) and provide safe `.example` templates when needed.

---

## 8. Development Quality & Beginner-Friendly Session Workflow

We prioritize **real, working, understandable code** over rushing. Avoid dead buttons, placeholder pages pretending to work, fake persistence, hardcoded mock data presented as live data, giant unmaintainable files, or hidden errors.

**Standard 8-Step Workflow for Every Implementation Stage:**
1. Explain what is going to be built (in plain language).
2. Identify the exact files involved.
3. Implement the changes cleanly.
4. Run relevant builds or tests.
5. Fix any genuine errors.
6. Explain what was changed and why.
7. Show how to verify the feature manually (browser, curl, Postman, or MySQL).
8. Update `docs/DEVELOPMENT_CHECKLIST.md`.

Never claim a feature is complete unless it has been built/tested and verified. Never make silent architectural changes or destructive operations without asking first.

---

## 9. Repository Structure & Persistent Documentation

```text
ecommerce-product-order-management/
├── PROJECT_GUIDE.md             # Master instructions & shared project rules (this file)
├── README.md                    # Project overview, folder map, and setup guide
├── .gitignore                   # Git ignore rules for Java, Angular, IDE, and secrets
├── docs/
│   ├── PROJECT_REQUIREMENTS.md  # Detailed functional, data, and business requirements
│   ├── TEAM_WORKFLOW.md         # Beginner-friendly Git, PR, and collaboration guide
│   ├── API_CONTRACT.md          # Shared REST API contract (currently unfinished template)
│   └── DEVELOPMENT_CHECKLIST.md # Live progress checklist across all phases
├── frontend/                    # Angular 17 application (Farhan)
├── backend/                     # Spring Boot 4.x Maven application (Qureshi)
├── database/                    # MySQL 8 schema & seed SQL scripts
├── postman/                     # Postman collections & environment templates
└── screenshots/                 # Evidence screenshots for assignment submission
```

---

## 10. Required Assignment Evidence

By project completion, the repository and `screenshots/` folder must provide genuine evidence of:
1. Project setup and folder structure
2. Dashboard
3. Create operation
4. Read / list operation
5. Update operation
6. Delete or status-update operation
7. Postman API testing
8. MySQL tables, records, and relationships
