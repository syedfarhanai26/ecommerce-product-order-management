# Team Collaboration & Git Workflow Guide

This guide explains how **Syed Farhan** (Frontend) and **Mohammed Choudry Qureshi** (Backend) work together cleanly on GitHub without overwriting each other's code or breaking the `main` branch.

---

## 1. Branch Strategy

We use **three primary branches**:

| Branch Name | Who Uses It | Purpose |
| :--- | :--- | :--- |
| `main` | Both (via Pull Requests) | Stable, tested, integrated project code |
| `feature/farhan-frontend` | Syed Farhan | All Angular 17 frontend work (`frontend/`) |
| `feature/qureshi-backend` | Mohammed Choudry Qureshi | All Spring Boot 4.x & MySQL 8 work (`backend/`, `database/`, `postman/`) |

### Strict Separation Rules
- **NEVER** commit backend Java/Spring/SQL implementation to `feature/farhan-frontend`.
- **NEVER** commit frontend Angular/TypeScript/HTML/CSS implementation to `feature/qureshi-backend`.
- Shared documentation (`docs/`, `README.md`, `PROJECT_GUIDE.md`) should be updated thoughtfully and merged cleanly via Pull Requests into `main`.

---

## 2. How Our Day-to-Day Git Workflow Works (Plain Language)

1. **Make sure you are on your own branch** before writing code:
   - Farhan checks: `git branch` -> should show `* feature/farhan-frontend`
   - Qureshi checks: `git branch` -> should show `* feature/qureshi-backend`
2. **Pull latest integrated updates from `main`** when starting a new feature so you stay up to date with `docs/API_CONTRACT.md` and merged changes.
3. **Work in small, verifiable stages:**
   - Build one small feature at a time (for example: "Category entity and REST endpoints" or "Category list and create form").
   - Test it locally before committing.
4. **Stage and commit with a clear message:**
   - Good: `feat(backend): add Category entity, repository, and CRUD endpoints`
   - Good: `feat(frontend): create category list and reactive create form`
   - Avoid: `update`, `fix stuff`, `final final code`
5. **Push your branch to GitHub** and open a **Pull Request (PR)** into `main` when a milestone is complete and tested.
6. **Review before merging:** Both team members review the PR so both understand the entire application (frontend + backend).

---

## 3. Keeping Secrets & Passwords Out of Git

**NEVER commit:**
- MySQL passwords or personal database credentials
- API keys, JWT secrets, or `.env` files
- Local machine-specific configuration files

**Safe pattern we will follow:**
- Store only placeholder values in tracked example files (such as `application.properties` with placeholders or `application.properties.example`).
- Put real local MySQL passwords in `application-local.properties` or environment variables—`.gitignore` already blocks `application-local.properties` and `.env` files from being committed.

---

## 4. How Frontend & Backend Coordinate on APIs

1. Both developers agree on endpoint URLs, request JSON, and response JSON in [`docs/API_CONTRACT.md`](API_CONTRACT.md).
2. Qureshi implements and tests the backend endpoint in Spring Boot + Postman.
3. Once verified, `docs/API_CONTRACT.md` is updated with the exact request/response payloads and status codes.
4. Farhan builds the Angular service and UI components against that verified contract.

---

## 5. Git Integrity Rules

- Every commit must represent real work done at the time it was built.
- Never alter Git dates, fake authors, or rewrite shared history on `main`.
- Always check `git status` and `git diff` before committing so no unintended files or credentials are included.
