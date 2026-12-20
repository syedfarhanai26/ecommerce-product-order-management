---
description: Verify, build, test, inspect routes/API assumptions, and document the Angular frontend
---

# Farhan Frontend Verification & Maintenance Cycle

Follow these steps in order whenever verifying or finalizing frontend changes on `feature/farhan-frontend`:

1. **Inspect Changed Frontend Files**
   - Run `git status --short` and `git diff --stat` to confirm all edits stay inside `frontend/`, `.agents/`, and approved `docs/`.
   - Confirm no files in `backend/`, `database/`, or `postman/` were touched.

2. **Check TypeScript Errors**
   - Ensure the compatible isolated Node 20 runtime is active in the current shell session.
   - Run TypeScript type checking inside `frontend/` (`npm run typecheck` / `npx tsc --noEmit`).

3. **Run Angular Build**
   - Run the Angular production/workspace build inside `frontend/` (`npm run build`).
   - Verify zero compilation or bundle budget errors.

4. **Run Applicable Tests**
   - Run the configured unit/component test suite inside `frontend/` (`npm run test:ci` or `npm test` in headless single-run mode).
   - Run `npm run lint` if linting is configured.

5. **Fix Identified Failures**
   - Address any TypeScript, template, routing, form validation, or test failures directly in the source files without weakening assertions or silencing errors.
   - Re-run steps 2–4 until clean.

6. **Inspect Affected Routes**
   - Verify all lazy-loaded feature routes (`/dashboard`, `/categories`, `/products`, `/customers`, `/orders`, plus detail/create/edit routes) and navigation links render without console or runtime errors.

7. **Verify API Integration Assumptions**
   - Cross-check Angular service endpoints and DTO models against `docs/API_CONTRACT.md`.
   - Confirm demo/mock mode is clearly labeled and real `HttpClient` services remain decoupled and ready for `http://localhost:8080/api`.

8. **Update Frontend Documentation**
   - Update `frontend/README.md`, `docs/FRONTEND_ARCHITECTURE.md`, `docs/FRONTEND_PROGRESS.md`, and `docs/DEVELOPMENT_CHECKLIST.md` to match verified implementation only.

9. **Report Unresolved Issues**
   - Explicitly list any unverified backend endpoints, missing assignment PDF details, or failing/skipped checks.

10. **Produce a Concise Change Summary**
    - Summarize modified files, build/test results observed, manual verification steps, and next Git review steps (without committing or pushing automatically).
