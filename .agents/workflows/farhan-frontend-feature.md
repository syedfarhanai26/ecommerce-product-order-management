---
description: End-to-end guide for implementing a new Angular frontend feature or module on feature/farhan-frontend
---

# Farhan Frontend Feature Development Workflow

Use this workflow when adding or extending a feature in `frontend/`:

1. **Requirements**
   - Read `PROJECT_GUIDE.md`, `docs/PROJECT_REQUIREMENTS.md`, and `docs/API_CONTRACT.md`.
   - Confirm the target entity fields, business validation rules, and whether the feature is internal-admin only.

2. **Existing Code Inspection**
   - Inspect existing modules, models, services, shared components, and routes inside `frontend/src/app/`.
   - Reuse `SharedModule` UI components (tables, status badges, loading/empty/error states, confirmation dialogs) instead of duplicating markup.

3. **Implementation**
   - Define or update TypeScript models/DTOs in `src/app/core/models/` (or feature `models/`).
   - Implement/update the service methods (`HttpClient` + isolated mock/demo adapter if mock mode is active).
   - Build or update Reactive Forms, validation feedback, duplicate-submit guards, and feature routes/components inside the relevant feature module.

4. **Testing**
   - Add or update `.spec.ts` unit/component tests covering form validation, service calls, and key UI states.
   - Run `npm run typecheck`, `npm run build`, and `npm run test:ci` under the compatible Node 20 runtime.

5. **Review**
   - Check `git status --short` and `git diff` to ensure clean separation from backend files, consistent styling, and no dead buttons or hardcoded live claims.

6. **Documentation**
   - Update `docs/API_CONTRACT.md` if new endpoint assumptions were added.
   - Update `frontend/README.md`, `docs/FRONTEND_ARCHITECTURE.md`, and `docs/FRONTEND_PROGRESS.md`.
