import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config.service';
import { sanitizeReturnUrl } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth.service';
import { extractErrorMessage } from '../../core/models/api-error.model';

function usernameOrEmailValidator(control: AbstractControl): ValidationErrors | null {
  const rawValue = typeof control.value === 'string' ? control.value : '';
  const trimmed = rawValue.trim();

  if (!trimmed) {
    return { required: true };
  }

  if (trimmed.includes('@')) {
    return Validators.email({ value: trimmed } as AbstractControl);
  }

  if (trimmed.length < 3) {
    return { minlength: { requiredLength: 3, actualLength: trimmed.length } };
  }

  return null;
}

@Component({
  selector: 'app-login-page',
  templateUrl: './login-page.component.html'
})
export class LoginPageComponent implements OnInit {
  readonly form = this.fb.nonNullable.group({
    username: ['', [usernameOrEmailValidator]],
    password: ['', [Validators.required]]
  });

  readonly isProduction = this.config.isProduction;
  readonly apiBaseUrl = this.config.apiBaseUrl;

  showPassword = false;
  isSubmitting = false;
  errorMessage = '';
  noticeMessage = '';
  noticeType: 'warning' | 'success' | '' = '';
  private returnUrl = '/dashboard';

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly config: AppConfigService
  ) {}

  ngOnInit(): void {
    const queryMap = this.route.snapshot.queryParamMap;
    this.returnUrl = sanitizeReturnUrl(queryMap.get('returnUrl'), '/dashboard');

    const reason = queryMap.get('reason');
    if (reason === 'expired') {
      this.noticeType = 'warning';
      this.noticeMessage = 'Your administrator session expired. Please sign in again.';
    } else if (reason === 'logout') {
      this.noticeType = 'success';
      this.noticeMessage = 'You have been signed out securely.';
    }
  }

  get usernameControl(): AbstractControl {
    return this.form.controls.username;
  }

  get passwordControl(): AbstractControl {
    return this.form.controls.password;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  dismissError(): void {
    this.errorMessage = '';
  }

  onSubmit(): void {
    if (this.isSubmitting) {
      return;
    }

    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { username, password } = this.form.getRawValue();
    this.isSubmitting = true;

    this.authService
      .login({ username, password })
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: () => {
          void this.router.navigateByUrl(this.returnUrl);
        },
        error: (err: unknown) => {
          this.errorMessage = extractErrorMessage(
            err,
            'Sign-in failed. Verify your administrator credentials and try again.'
          );
        }
      });
  }
}
