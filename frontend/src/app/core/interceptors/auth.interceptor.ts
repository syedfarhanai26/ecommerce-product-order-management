import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import { AuthService, SKIP_AUTH_HANDLING } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private readonly authService: AuthService,
    private readonly config: AppConfigService
  ) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (req.context.get(SKIP_AUTH_HANDLING) || this.isPublicAuthEndpoint(req.url)) {
      return next.handle(req);
    }

    let outboundReq = req;
    if (this.isProtectedApiRequest(req.url)) {
      const authHeader = this.authService.getAuthorizationHeaderValue();
      if (authHeader && !req.headers.has('Authorization')) {
        outboundReq = req.clone({
          setHeaders: {
            Authorization: authHeader
          }
        });
      }
    }

    return next.handle(outboundReq).pipe(
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.authService.handleUnauthorized();
        }
        return throwError(() => error);
      })
    );
  }

  private isProtectedApiRequest(url: string): boolean {
    const cleanUrl = url.split('?')[0];
    return cleanUrl.startsWith(this.config.apiBaseUrl) || cleanUrl.startsWith('/api/');
  }

  private isPublicAuthEndpoint(url: string): boolean {
    const cleanUrl = url.split('?')[0].replace(/\/+$/, '');
    return cleanUrl.endsWith('/auth/login');
  }
}
