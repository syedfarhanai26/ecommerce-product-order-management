import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config.service';
import { AuthService } from '../../core/services/auth.service';
import { SharedModule } from '../../shared/shared.module';
import { LoginPageComponent } from './login-page.component';

describe('LoginPageComponent', () => {
  let component: LoginPageComponent;
  let fixture: ComponentFixture<LoginPageComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let router: Router;
  let queryParamsMap = convertToParamMap({});

  beforeEach(async () => {
    queryParamsMap = convertToParamMap({});
    authServiceSpy = jasmine.createSpyObj<AuthService>('AuthService', ['login']);

    await TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule],
      declarations: [LoginPageComponent],
      providers: [
        AppConfigService,
        { provide: AuthService, useValue: authServiceSpy },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { get queryParamMap() { return queryParamsMap; } } }
        }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(LoginPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should render RetailOps Admin login form without public registration links', () => {
    createComponent();
    const element = fixture.nativeElement as HTMLElement;
    const text = element.textContent ?? '';

    expect(text).toContain('RetailOps Admin');
    expect(text).toContain('Sign in to console');
    expect(element.querySelector('#login-username')).toBeTruthy();
    expect(element.querySelector('#login-password')).toBeTruthy();
    expect(element.querySelector('button[type="submit"]')?.textContent).toContain('Sign In');
    expect(text.toLowerCase()).not.toContain('create account');
  });

  it('should enforce required-field and email validation and block submit when invalid', () => {
    createComponent();
    component.onSubmit();
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Username or email is required.');
    expect(text).toContain('Password is required.');
    expect(authServiceSpy.login).not.toHaveBeenCalled();

    component.form.patchValue({ username: 'invalid-email@', password: 'secret' });
    component.form.markAllAsTouched();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Enter a valid email address.');
    component.onSubmit();
    expect(authServiceSpy.login).not.toHaveBeenCalled();
  });

  it('should toggle password visibility when toggle button is clicked', () => {
    createComponent();
    const element = fixture.nativeElement as HTMLElement;
    const passwordInput = element.querySelector('#login-password') as HTMLInputElement;
    const toggleBtn = element.querySelector('.password-toggle-btn') as HTMLButtonElement;

    expect(passwordInput.type).toBe('password');
    toggleBtn.click();
    fixture.detectChanges();
    expect(passwordInput.type).toBe('text');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('should authenticate valid credentials and redirect to safe returnUrl', () => {
    queryParamsMap = convertToParamMap({ returnUrl: '/orders/4' });
    createComponent();
    const navigateSpy = spyOn(router, 'navigateByUrl').and.resolveTo(true);

    authServiceSpy.login.and.returnValue(
      of({
        accessToken: 'jwt-valid',
        tokenType: 'Bearer',
        expiresAt: Date.now() + 3600_000,
        user: { username: 'administrator', role: 'ADMIN' }
      })
    );

    component.form.setValue({ username: 'administrator', password: 'entered-password' });
    component.onSubmit();

    expect(authServiceSpy.login).toHaveBeenCalledWith({
      username: 'administrator',
      password: 'entered-password'
    });
    expect(navigateSpy).toHaveBeenCalledWith('/orders/4');
  });

  it('should ignore unsafe external returnUrl and display invalid credentials message on failure', () => {
    queryParamsMap = convertToParamMap({ returnUrl: '//malicious.example', reason: 'expired' });
    createComponent();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Your administrator session expired'
    );

    authServiceSpy.login.and.returnValue(
      throwError(() => new Error('Invalid credentials or expired administrator session.'))
    );

    component.form.setValue({ username: 'administrator', password: 'wrong-password' });
    component.onSubmit();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Invalid credentials or expired administrator session.'
    );
    expect(component.isSubmitting).toBeFalse();
  });
});
