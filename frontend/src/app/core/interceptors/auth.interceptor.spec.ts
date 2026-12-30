import { HTTP_INTERCEPTORS, HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppConfigService } from '../config/app-config.service';
import { AuthService } from '../services/auth.service';
import { ApiErrorInterceptor } from './api-error.interceptor';
import { AuthInterceptor } from './auth.interceptor';

describe('AuthInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let config: AppConfigService;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  beforeEach(() => {
    authServiceSpy = jasmine.createSpyObj<AuthService>('AuthService', [
      'getAuthorizationHeaderValue',
      'handleUnauthorized'
    ]);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AppConfigService,
        { provide: AuthService, useValue: authServiceSpy },
        { provide: HTTP_INTERCEPTORS, useClass: ApiErrorInterceptor, multi: true },
        { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    config = TestBed.inject(AppConfigService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should attach Bearer Authorization header to protected API requests', () => {
    authServiceSpy.getAuthorizationHeaderValue.and.returnValue('Bearer secret-jwt');

    http.get(`${config.apiBaseUrl}/products`).subscribe();

    const req = httpMock.expectOne(`${config.apiBaseUrl}/products`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer secret-jwt');
    req.flush([]);
  });

  it('should NOT attach Authorization header or call handleUnauthorized on /auth/login requests', () => {
    authServiceSpy.getAuthorizationHeaderValue.and.returnValue('Bearer stale-jwt');
    let capturedErrorMessage = '';

    http.post(`${config.apiBaseUrl}/auth/login`, { username: 'admin', password: 'wrong' }).subscribe({
      next: () => fail('Expected 401 failure'),
      error: (err: Error) => {
        capturedErrorMessage = err.message;
      }
    });

    const req = httpMock.expectOne(`${config.apiBaseUrl}/auth/login`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush(
      { message: 'Invalid username or password' },
      { status: 401, statusText: 'Unauthorized' }
    );

    expect(authServiceSpy.handleUnauthorized).not.toHaveBeenCalled();
    expect(capturedErrorMessage).toBe('Invalid username or password');
  });

  it('should clear session via handleUnauthorized when protected API responds with HTTP 401', () => {
    authServiceSpy.getAuthorizationHeaderValue.and.returnValue('Bearer expired-jwt');
    let capturedErrorMessage = '';

    http.get(`${config.apiBaseUrl}/orders`).subscribe({
      next: () => fail('Expected 401 failure'),
      error: (err: Error) => {
        capturedErrorMessage = err.message;
      }
    });

    const req = httpMock.expectOne(`${config.apiBaseUrl}/orders`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer expired-jwt');
    req.flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(authServiceSpy.handleUnauthorized).toHaveBeenCalledTimes(1);
    expect(capturedErrorMessage).toContain('Invalid credentials or expired administrator session');
  });
});
