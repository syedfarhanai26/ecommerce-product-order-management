import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AppConfigService } from './core/config/app-config.service';
import { AppComponent } from './app.component';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { SharedModule } from './shared/shared.module';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, SharedModule],
      declarations: [AppComponent, AdminLayoutComponent],
      providers: [AppConfigService]
    }).compileComponents();
  });

  it('should create the app shell with navigation links', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(fixture.componentInstance).toBeTruthy();
    expect(compiled.textContent).toContain('RetailOps Admin');
    expect(compiled.textContent).toContain('Dashboard');
    expect(compiled.textContent).toContain('Categories');
    expect(compiled.textContent).toContain('Products');
    expect(compiled.textContent).toContain('Customers');
    expect(compiled.textContent).toContain('Orders');
  });

  it('should display the demo banner when mock mode is enabled', () => {
    const config = TestBed.inject(AppConfigService);
    config.setMockMode(true);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Development Demo Mode');
  });
});
