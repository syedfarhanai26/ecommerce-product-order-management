import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { SharedModule } from '../../shared/shared.module';
import { ProductFormPageComponent } from './product-form-page.component';

describe('ProductFormPageComponent', () => {
  let component: ProductFormPageComponent;
  let fixture: ComponentFixture<ProductFormPageComponent>;

  const categoryServiceStub = {
    getAll: () =>
      of([{ categoryId: 1, categoryName: 'Peripherals', description: '', active: true }])
  };

  const productServiceStub = {
    create: jasmine.createSpy('create').and.returnValue(of({ productId: 1 }))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule],
      declarations: [ProductFormPageComponent],
      providers: [
        { provide: CategoryService, useValue: categoryServiceStub },
        { provide: ProductService, useValue: productServiceStub },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFormPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should reject negative stock or zero/negative price', () => {
    component.form.patchValue({
      productName: 'Test Item',
      sku: 'TST-01',
      categoryId: 1,
      unitPrice: 0,
      stockQuantity: -5
    });

    expect(component.form.controls.unitPrice.invalid).toBeTrue();
    expect(component.form.controls.stockQuantity.invalid).toBeTrue();
    expect(component.form.invalid).toBeTrue();
  });

  it('should accept valid product inputs', () => {
    component.form.patchValue({
      productName: 'Test Item',
      sku: 'TST-01',
      categoryId: 1,
      unitPrice: 499.5,
      stockQuantity: 10,
      active: true
    });

    expect(component.form.valid).toBeTrue();
  });
});
