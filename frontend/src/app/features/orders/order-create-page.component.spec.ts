import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config.service';
import { CustomerService } from '../../core/services/customer.service';
import { OrderService } from '../../core/services/order.service';
import { ProductService } from '../../core/services/product.service';
import { SharedModule } from '../../shared/shared.module';
import { OrderCreatePageComponent } from './order-create-page.component';

describe('OrderCreatePageComponent', () => {
  let component: OrderCreatePageComponent;
  let fixture: ComponentFixture<OrderCreatePageComponent>;

  const customerServiceStub = {
    getAll: () =>
      of([
        {
          customerId: 1,
          customerName: 'Asha Retail',
          email: 'asha@example.com',
          phone: '9876543210',
          address: 'Bengaluru'
        }
      ])
  };

  const productServiceStub = {
    getAll: () =>
      of([
        {
          productId: 10,
          productName: 'Keyboard',
          sku: 'KB-1',
          categoryId: 1,
          unitPrice: 1500,
          stockQuantity: 10,
          active: true
        },
        {
          productId: 11,
          productName: 'Mouse',
          sku: 'MS-1',
          categoryId: 1,
          unitPrice: 500,
          stockQuantity: 5,
          active: true
        }
      ])
  };

  const orderServiceStub = {
    create: jasmine.createSpy('create')
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule],
      declarations: [OrderCreatePageComponent],
      providers: [
        AppConfigService,
        { provide: CustomerService, useValue: customerServiceStub },
        { provide: ProductService, useValue: productServiceStub },
        { provide: OrderService, useValue: orderServiceStub },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: { get: () => null } } }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(OrderCreatePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should compute line totals and subtotal preview across multiple items', () => {
    component.form.patchValue({ customerId: 1 });
    component.itemsArray.at(0).patchValue({ productId: 10, quantity: 2 });
    component.addItemRow();
    component.itemsArray.at(1).patchValue({ productId: 11, quantity: 3 });

    expect(component.lineTotal(component.itemsArray.at(0))).toBe(3000);
    expect(component.lineTotal(component.itemsArray.at(1))).toBe(1500);
    expect(component.subtotalPreview).toBe(4500);
    expect(component.grandTotalPreview).toBe(4500);
  });

  it('should detect duplicate product selections and block submission', () => {
    component.form.patchValue({ customerId: 1 });
    component.itemsArray.at(0).patchValue({ productId: 10, quantity: 1 });
    component.addItemRow();
    component.itemsArray.at(1).patchValue({ productId: 10, quantity: 2 });

    expect(component.hasDuplicateProducts()).toBeTrue();
    component.onSubmit();
    expect(orderServiceStub.create).not.toHaveBeenCalled();
    expect(component.errorMessage).toContain('appear only once');
  });
});
