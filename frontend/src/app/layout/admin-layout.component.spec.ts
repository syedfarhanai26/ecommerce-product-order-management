import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject } from 'rxjs';
import { AppConfigService } from '../core/config/app-config.service';
import { AuthUser } from '../core/models/auth.model';
import { AuthService } from '../core/services/auth.service';
import { SharedModule } from '../shared/shared.module';
import { AdminLayoutComponent } from './admin-layout.component';

describe('AdminLayoutComponent', () => {
  let component: AdminLayoutComponent;
  let fixture: ComponentFixture<AdminLayoutComponent>;
  let userSubject: BehaviorSubject<AuthUser | null>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    userSubject = new BehaviorSubject<AuthUser | null>({
      username: 'administrator',
      role: 'ADMIN'
    });
    authServiceSpy = jasmine.createSpyObj<AuthService>('AuthService', ['logout'], {
      currentUser$: userSubject.asObservable()
    });

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, SharedModule],
      declarations: [AdminLayoutComponent],
      providers: [AppConfigService, { provide: AuthService, useValue: authServiceSpy }]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should display navigation links, authenticated admin user, and production API status', () => {
    const config = TestBed.inject(AppConfigService);
    config.setMockMode(true);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('RetailOps Admin');
    expect(text).toContain('Dashboard');
    expect(text).toContain('Categories');
    expect(text).toContain('Products');
    expect(text).toContain('Customers');
    expect(text).toContain('Orders');
    expect(text).toContain('administrator');
    expect(text).toContain('Sign Out');
    expect(config.isMockMode).toBeFalse();
    expect(text).toContain('Production MySQL API');
    expect(text).not.toContain('Development Demo Mode');
  });

  it('should trigger AuthService.logout when Sign Out button is clicked', () => {
    const signOutButton = (fixture.nativeElement as HTMLElement).querySelector(
      'button[aria-label="Sign out of administrator session"]'
    ) as HTMLButtonElement;

    expect(signOutButton).toBeTruthy();
    signOutButton.click();

    expect(authServiceSpy.logout).toHaveBeenCalledTimes(1);
  });
});
