import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CoreModule } from './core/core.module';
import { AuthService } from './core/services/auth.service';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { SharedModule } from './shared/shared.module';
import { AppRoutingModule } from './app-routing.module';

@Component({ template: '<p>Dashboard Stub</p>' })
class DummyPageComponent {}

describe('AppRoutingModule', () => {
  let router: Router;
  let authService: AuthService;

  beforeEach(async () => {
    window.sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        CoreModule,
        SharedModule,
        RouterTestingModule.withRoutes([
          { path: 'login', component: DummyPageComponent }
        ]),
        AppRoutingModule
      ],
      declarations: [AdminLayoutComponent, DummyPageComponent]
    }).compileComponents();

    router = TestBed.inject(Router);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    window.sessionStorage.clear();
  });

  it('should define login route and guarded routes for all five admin feature areas', () => {
    const topPaths = router.config.map((r) => r.path);
    expect(topPaths).toContain('login');
    expect(topPaths).toContain('**');

    const shellRoute = router.config.find((r) => r.path === '');
    expect(shellRoute?.canActivate?.length).toBeGreaterThan(0);
    expect(shellRoute?.canActivateChild?.length).toBeGreaterThan(0);

    const childPaths = (shellRoute?.children ?? []).map((r) => r.path);
    expect(childPaths).toContain('dashboard');
    expect(childPaths).toContain('categories');
    expect(childPaths).toContain('products');
    expect(childPaths).toContain('customers');
    expect(childPaths).toContain('orders');
  });

  it('should redirect unauthenticated navigation from protected /orders to /login', async () => {
    spyOn(authService, 'checkSessionState').and.returnValue('NONE');
    await router.navigateByUrl('/orders');
    expect(router.url).toBe('/login?returnUrl=%2Forders');
  });
});
