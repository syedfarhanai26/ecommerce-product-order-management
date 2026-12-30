import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { sanitizeReturnUrl } from '../models/auth.model';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const sessionState = authService.checkSessionState();
  if (sessionState === 'VALID') {
    return true;
  }

  const queryParams: Record<string, string> = {};
  if (sessionState === 'EXPIRED') {
    queryParams['reason'] = 'expired';
  }

  const safeReturnUrl =
    state.url && state.url !== '/' ? sanitizeReturnUrl(state.url, '') : '';
  if (safeReturnUrl) {
    queryParams['returnUrl'] = safeReturnUrl;
  }

  return router.createUrlTree(
    ['/login'],
    Object.keys(queryParams).length > 0 ? { queryParams } : undefined
  );
};

export const authChildGuard: CanActivateChildFn = (childRoute, state) =>
  authGuard(childRoute, state);

export const guestOnlyGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return router.createUrlTree(['/dashboard']);
  }

  return true;
};
