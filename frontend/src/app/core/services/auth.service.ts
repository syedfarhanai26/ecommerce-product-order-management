import { HttpClient, HttpContext, HttpContextToken, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, EMPTY, Observable, catchError, map, tap } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import {
  AuthSession,
  AuthUser,
  LoginRequest,
  LoginResponseDto,
  sanitizeReturnUrl
} from '../models/auth.model';

export const SKIP_AUTH_HANDLING = new HttpContextToken<boolean>(() => false);

const SESSION_STORAGE_KEY = 'retailops_admin_session';
const DEFAULT_TOKEN_TYPE = 'Bearer';
const DEFAULT_EXPIRES_IN_SECONDS = 3600;

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly sessionSubject = new BehaviorSubject<AuthSession | null>(null);
  private expiryTimerId: ReturnType<typeof setTimeout> | null = null;
  private isHandlingUnauthorized = false;

  readonly session$ = this.sessionSubject.asObservable();
  readonly currentUser$ = this.session$.pipe(map((session) => session?.user ?? null));
  readonly isAuthenticated$ = this.session$.pipe(map((session) => this.isSessionValid(session)));

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
    private readonly config: AppConfigService
  ) {
    this.restoreSession();
  }

  get loginEndpoint(): string {
    return `${this.config.apiBaseUrl}/auth/login`;
  }

  get logoutEndpoint(): string {
    return `${this.config.apiBaseUrl}/auth/logout`;
  }

  isAuthenticated(): boolean {
    return this.checkSessionState() === 'VALID';
  }

  checkSessionState(): 'VALID' | 'EXPIRED' | 'NONE' {
    const current = this.sessionSubject.value ?? this.readSessionFromStorage();
    if (!current) {
      return 'NONE';
    }

    if (!this.isSessionValid(current)) {
      this.clearSessionState();
      return 'EXPIRED';
    }

    if (!this.sessionSubject.value) {
      this.sessionSubject.next(current);
      this.scheduleExpiryTimer(current);
    }

    return 'VALID';
  }

  getCurrentUser(): AuthUser | null {
    return this.isAuthenticated() ? this.sessionSubject.value?.user ?? null : null;
  }

  getAccessToken(): string | null {
    return this.isAuthenticated() ? this.sessionSubject.value?.accessToken ?? null : null;
  }

  getAuthorizationHeaderValue(): string | null {
    if (!this.isAuthenticated() || !this.sessionSubject.value) {
      return null;
    }

    const tokenType = this.sessionSubject.value.tokenType || DEFAULT_TOKEN_TYPE;
    return `${tokenType} ${this.sessionSubject.value.accessToken}`;
  }

  login(credentials: LoginRequest): Observable<AuthSession> {
    const payload: LoginRequest = {
      username: credentials.username.trim(),
      password: credentials.password
    };

    return this.http.post<LoginResponseDto>(this.loginEndpoint, payload).pipe(
      map((response) => this.buildValidatedSession(response)),
      tap((session) => {
        this.isHandlingUnauthorized = false;
        this.persistSession(session);
        this.sessionSubject.next(session);
        this.scheduleExpiryTimer(session);
      })
    );
  }

  logout(options?: {
    notifyBackend?: boolean;
    redirectToLogin?: boolean;
    returnUrl?: string;
    reason?: 'logout' | 'expired';
  }): void {
    const notifyBackend = options?.notifyBackend ?? true;
    const redirectToLogin = options?.redirectToLogin ?? true;
    const reason = options?.reason ?? 'logout';
    const existingAuthHeader = this.getAuthorizationHeaderValue();

    this.clearSessionState();

    if (notifyBackend && existingAuthHeader && reason !== 'expired') {
      this.http
        .post<void>(
          this.logoutEndpoint,
          {},
          {
            headers: new HttpHeaders({ Authorization: existingAuthHeader }),
            context: new HttpContext().set(SKIP_AUTH_HANDLING, true)
          }
        )
        .pipe(catchError(() => EMPTY))
        .subscribe();
    }

    if (redirectToLogin) {
      this.navigateToLogin(reason, options?.returnUrl);
    }
  }

  handleUnauthorized(currentUrl?: string): void {
    if (this.isHandlingUnauthorized) {
      return;
    }

    this.isHandlingUnauthorized = true;
    this.clearSessionState();

    const activeUrl = currentUrl ?? this.router.url;
    if (!activeUrl.startsWith('/login')) {
      this.navigateToLogin('expired', activeUrl);
    }

    queueMicrotask(() => {
      this.isHandlingUnauthorized = false;
    });
  }

  private buildValidatedSession(response: LoginResponseDto | null | undefined): AuthSession {
    if (!response || typeof response.accessToken !== 'string' || !response.accessToken.trim()) {
      throw new Error('Authentication response did not include a valid access token.');
    }

    const user = response.user;
    if (!user || typeof user.username !== 'string' || !user.username.trim()) {
      throw new Error('Authentication response did not include administrator account details.');
    }

    if (typeof user.role !== 'string' || user.role.trim().toUpperCase() !== 'ADMIN') {
      throw new Error('Administrator role (ADMIN) is required to access this console.');
    }

    const expiresInSeconds =
      typeof response.expiresIn === 'number' && Number.isFinite(response.expiresIn) && response.expiresIn > 0
        ? response.expiresIn
        : DEFAULT_EXPIRES_IN_SECONDS;

    return {
      accessToken: response.accessToken.trim(),
      tokenType: response.tokenType?.trim() || DEFAULT_TOKEN_TYPE,
      expiresAt: Date.now() + expiresInSeconds * 1000,
      user: {
        username: user.username.trim(),
        role: user.role.trim().toUpperCase(),
        email: user.email?.trim(),
        fullName: user.fullName?.trim()
      }
    };
  }

  private isSessionValid(session: AuthSession | null | undefined): session is AuthSession {
    if (!session || typeof session.accessToken !== 'string' || !session.accessToken.trim()) {
      return false;
    }

    if (!session.user || session.user.role?.toUpperCase() !== 'ADMIN') {
      return false;
    }

    return typeof session.expiresAt === 'number' && Date.now() < session.expiresAt;
  }

  private restoreSession(): void {
    const stored = this.readSessionFromStorage();
    if (!stored) {
      return;
    }

    if (this.isSessionValid(stored)) {
      this.sessionSubject.next(stored);
      this.scheduleExpiryTimer(stored);
      return;
    }

    this.clearSessionState();
  }

  private persistSession(session: AuthSession): void {
    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage write errors in restricted browsing modes; in-memory BehaviorSubject still holds session.
    }
  }

  private readSessionFromStorage(): AuthSession | null {
    try {
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as AuthSession;
    } catch {
      this.clearStoredSession();
      return null;
    }
  }

  private clearSessionState(): void {
    if (this.expiryTimerId !== null) {
      clearTimeout(this.expiryTimerId);
      this.expiryTimerId = null;
    }
    this.clearStoredSession();
    if (this.sessionSubject.value !== null) {
      this.sessionSubject.next(null);
    }
  }

  private clearStoredSession(): void {
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup errors in restricted environments.
    }
  }

  private scheduleExpiryTimer(session: AuthSession): void {
    if (this.expiryTimerId !== null) {
      clearTimeout(this.expiryTimerId);
    }

    const remainingMs = session.expiresAt - Date.now();
    if (remainingMs <= 0) {
      this.clearSessionState();
      return;
    }

    // Clamp setTimeout delay below 2^31 - 1 ms to avoid browser timer overflow.
    const safeDelayMs = Math.min(remainingMs, 2_147_483_647);
    this.expiryTimerId = setTimeout(() => {
      if (!this.isSessionValid(this.sessionSubject.value)) {
        this.handleUnauthorized(this.router.url);
      }
    }, safeDelayMs);
  }

  private navigateToLogin(reason: 'logout' | 'expired', rawReturnUrl?: string): void {
    const safeReturnUrl =
      rawReturnUrl && rawReturnUrl !== '/' ? sanitizeReturnUrl(rawReturnUrl, '') : '';

    const queryParams: Record<string, string> = { reason };
    if (safeReturnUrl) {
      queryParams['returnUrl'] = safeReturnUrl;
    }

    void this.router.navigate(['/login'], { queryParams });
  }
}
