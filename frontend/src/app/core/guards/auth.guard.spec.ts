import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree
} from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { authChildGuard, authGuard, guestOnlyGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('Auth Guards', () => {
  let router: Router;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  const dummyRoute = {} as ActivatedRouteSnapshot;

  beforeEach(() => {
    authServiceSpy = jasmine.createSpyObj<AuthService>('AuthService', [
      'checkSessionState',
      'isAuthenticated'
    ]);

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [{ provide: AuthService, useValue: authServiceSpy }]
    });

    router = TestBed.inject(Router);
  });

  it('should allow authenticated administrators to access protected routes', () => {
    authServiceSpy.checkSessionState.and.returnValue('VALID');
    const state = { url: '/products' } as RouterStateSnapshot;

    const activateResult = TestBed.runInInjectionContext(() => authGuard(dummyRoute, state));
    const childResult = TestBed.runInInjectionContext(() => authChildGuard(dummyRoute, state));

    expect(activateResult).toBeTrue();
    expect(childResult).toBeTrue();
  });

  it('should redirect unauthenticated users to /login preserving returnUrl', () => {
    authServiceSpy.checkSessionState.and.returnValue('NONE');
    const state = { url: '/orders/4' } as RouterStateSnapshot;

    const result = TestBed.runInInjectionContext(() => authGuard(dummyRoute, state)) as UrlTree;
    expect(router.serializeUrl(result)).toBe('/login?returnUrl=%2Forders%2F4');
  });

  it('should redirect users with expired sessions to /login?reason=expired', () => {
    authServiceSpy.checkSessionState.and.returnValue('EXPIRED');
    const state = { url: '/customers' } as RouterStateSnapshot;

    const result = TestBed.runInInjectionContext(() => authGuard(dummyRoute, state)) as UrlTree;
    expect(router.serializeUrl(result)).toBe('/login?reason=expired&returnUrl=%2Fcustomers');
  });

  it('should redirect authenticated administrators away from /login to /dashboard', () => {
    authServiceSpy.isAuthenticated.and.returnValue(true);
    const state = { url: '/login' } as RouterStateSnapshot;

    const result = TestBed.runInInjectionContext(() => guestOnlyGuard(dummyRoute, state)) as UrlTree;
    expect(router.serializeUrl(result)).toBe('/dashboard');
  });

  it('should allow unauthenticated visitors to access /login', () => {
    authServiceSpy.isAuthenticated.and.returnValue(false);
    const state = { url: '/login' } as RouterStateSnapshot;

    const result = TestBed.runInInjectionContext(() => guestOnlyGuard(dummyRoute, state));
    expect(result).toBeTrue();
  });
});
