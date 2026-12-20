# E-Commerce Product Catalogue and Order Administration System

An internal retail administration web application built for the **L&T EduTech Academic Full-Stack Project** (Department of AIML, Semester 3, Section G).

This application centralizes product categories, product catalogue items, stock levels, customer records, multi-item sales orders, total calculations, and order status history tracking.

> **Current Status:** Foundation & Documentation Phase (no application code, SQL tables, or dependencies have been generated yet).

---

## Team Members

| Role | Name | USN / ID | Git Branch |
| :--- | :--- | :--- | :--- |
| Frontend Developer | **Syed Farhan** | `1BM26AI436-T` | `feature/farhan-frontend` |
| Backend Developer | **Mohammed Choudry Qureshi** | `1BM26AI432-T` | `feature/qureshi-backend` |

- **Repository:** [syedfarhanai26/ecommerce-product-order-management](https://github.com/syedfarhanai26/ecommerce-product-order-management)

---

## Technology Stack

- **Frontend:** Angular 17 (Module-based architecture), TypeScript, HTML, CSS/SCSS, Angular Router, HttpClient, Reactive Forms
- **Backend:** Java, Spring Boot 4.x, Spring MVC, Spring Data JPA, Hibernate, Maven, RESTful APIs
- **Database:** MySQL 8
- **Testing & Tools:** JUnit 5, Postman, Git, GitHub

---

## Repository Folder Structure

| Path | Purpose |
| :--- | :--- |
| [`PROJECT_GUIDE.md`](PROJECT_GUIDE.md) | Master project rules, stack constraints, data entities, and session workflow |
| [`docs/PROJECT_REQUIREMENTS.md`](docs/PROJECT_REQUIREMENTS.md) | Detailed problem statement, entity specs, business rules, and open questions |
| [`docs/TEAM_WORKFLOW.md`](docs/TEAM_WORKFLOW.md) | Step-by-step Git branching, Pull Request, and collaboration guide |
| [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md) | Draft REST API specification shared between frontend and backend *(unfinished template)* |
| [`docs/DEVELOPMENT_CHECKLIST.md`](docs/DEVELOPMENT_CHECKLIST.md) | Phase-by-phase development and verification checklist |
| `frontend/` | Angular 17 administration UI *(to be initialized on `feature/farhan-frontend`)* |
| `backend/` | Spring Boot 4.x REST API & business logic *(to be initialized on `feature/qureshi-backend`)* |
| `database/` | MySQL 8 DDL schema and sample seed scripts *(to be created during backend phase)* |
| `postman/` | Exported Postman collections and safe environment templates |
| `screenshots/` | Genuine screenshots for assignment submission evidence |

---

## Setup & Running Instructions

> **Pending Initialization:** Application setup commands for MySQL, Spring Boot (`backend/`), and Angular (`frontend/`) will be added here as each module is created and verified.

### Planned Local Prerequisites
- **Java JDK** (compatible with Spring Boot 4.x) and **Maven**
- **MySQL 8** Server
- **Node.js** and **Angular CLI 17**
- **Postman** and **Git**

---

## Assignment Evidence Areas

Screenshots and exported artifacts will be organized to demonstrate:
1. Project setup & folder structure
2. Admin Dashboard
3. Create operations
4. Read / list operations
5. Update operations
6. Delete / status-change operations
7. Postman API test runs
8. MySQL 8 tables, sample records, and foreign-key relationships
