import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AppRoutingModule } from './app-routing.module';

describe('AppRoutingModule', () => {
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, AppRoutingModule]
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  it('should define lazy-loaded routes for all five admin feature areas', () => {
    const paths = router.config.map((r) => r.path);
    expect(paths).toContain('dashboard');
    expect(paths).toContain('categories');
    expect(paths).toContain('products');
    expect(paths).toContain('customers');
    expect(paths).toContain('orders');
    expect(paths).toContain('**');
  });
});
