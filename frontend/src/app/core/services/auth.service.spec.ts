import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AppConfigService } from '../config/app-config.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;
  let config: AppConfigService;

  beforeEach(() => {
    window.sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [AuthService, AppConfigService]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    config = TestBed.inject(AppConfigService);
  });

  afterEach(() => {
    httpMock.verify();
    window.sessionStorage.clear();
  });

  it('should authenticate administrator, persist session token, and omit password from storage', () => {
    service.login({ username: ' administrator ', password: 'test-password' }).subscribe((session) => {
      expect(session.accessToken).toBe('jwt-token-123');
      expect(session.user.username).toBe('administrator');
      expect(session.user.role).toBe('ADMIN');
    });

    const req = httpMock.expectOne(`${config.apiBaseUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: 'administrator', password: 'test-password' });

    req.flush({
      accessToken: 'jwt-token-123',
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: { username: 'administrator', role: 'ADMIN' }
    });

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.getAccessToken()).toBe('jwt-token-123');
    expect(service.getAuthorizationHeaderValue()).toBe('Bearer jwt-token-123');

    const storedRaw = window.sessionStorage.getItem('retailops_admin_session') ?? '';
    expect(storedRaw).toContain('jwt-token-123');
    expect(storedRaw).not.toContain('test-password');
  });

  it('should reject login responses that do not carry the ADMIN role', () => {
    let capturedError = '';
    service.login({ username: 'staff', password: 'test-password' }).subscribe({
      next: () => fail('Expected non-ADMIN role to fail'),
      error: (err: Error) => {
        capturedError = err.message;
      }
    });

    const req = httpMock.expectOne(`${config.apiBaseUrl}/auth/login`);
    req.flush({
      accessToken: 'staff-token',
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: { username: 'staff', role: 'VIEWER' }
    });

    expect(capturedError).toContain('ADMIN');
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.getAccessToken()).toBeNull();
  });

  it('should clear session state when token expiry time has passed', () => {
    window.sessionStorage.setItem(
      'retailops_admin_session',
      JSON.stringify({
        accessToken: 'expired-token',
        tokenType: 'Bearer',
        expiresAt: Date.now() - 10_000,
        user: { username: 'administrator', role: 'ADMIN' }
      })
    );

    expect(service.checkSessionState()).toBe('EXPIRED');
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.getAccessToken()).toBeNull();
    expect(window.sessionStorage.getItem('retailops_admin_session')).toBeNull();
  });

  it('should clear session, send best-effort backend logout, and redirect to /login on logout', () => {
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);

    service.login({ username: 'administrator', password: 'test-password' }).subscribe();
    httpMock.expectOne(`${config.apiBaseUrl}/auth/login`).flush({
      accessToken: 'active-token',
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: { username: 'administrator', role: 'ADMIN' }
    });

    service.logout();

    const logoutReq = httpMock.expectOne(`${config.apiBaseUrl}/auth/logout`);
    expect(logoutReq.request.method).toBe('POST');
    expect(logoutReq.request.headers.get('Authorization')).toBe('Bearer active-token');
    logoutReq.flush(null);

    expect(service.isAuthenticated()).toBeFalse();
    expect(window.sessionStorage.getItem('retailops_admin_session')).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith(['/login'], { queryParams: { reason: 'logout' } });
  });
});
