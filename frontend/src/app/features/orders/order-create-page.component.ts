import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config.service';
import { Customer } from '../../core/models/customer.model';
import { Product } from '../../core/models/product.model';
import { CustomerService } from '../../core/services/customer.service';
import { OrderService } from '../../core/services/order.service';
import { ProductService } from '../../core/services/product.service';

@Component({
  selector: 'app-order-create-page',
  templateUrl: './order-create-page.component.html'
})
export class OrderCreatePageComponent implements OnInit {
  customers: Customer[] = [];
  activeProducts: Product[] = [];
  loading = false;
  isSubmitting = false;
  errorMessage = '';

  readonly form = this.fb.nonNullable.group({
    customerId: [0, [Validators.required, Validators.min(1)]],
    notes: ['', [Validators.maxLength(250)]],
    items: this.fb.array<FormGroup>([])
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly customerService: CustomerService,
    private readonly productService: ProductService,
    private readonly orderService: OrderService,
    readonly config: AppConfigService
  ) {}

  ngOnInit(): void {
    this.addItemRow();
    const preselectedCustomer = Number(this.route.snapshot.queryParamMap.get('customerId'));

    this.loading = true;
    forkJoin({
      customers: this.customerService.getAll(),
      products: this.productService.getAll()
    }).subscribe({
      next: ({ customers, products }) => {
        this.customers = customers;
        this.activeProducts = products.filter((p) => p.active);
        if (preselectedCustomer && customers.some((c) => c.customerId === preselectedCustomer)) {
          this.form.patchValue({ customerId: preselectedCustomer });
        }
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  get itemsArray(): FormArray<FormGroup> {
    return this.form.controls.items;
  }

  addItemRow(): void {
    const group = this.fb.nonNullable.group({
      productId: [0, [Validators.required, Validators.min(1)]],
      quantity: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]]
    });
    this.itemsArray.push(group);
  }

  removeItemRow(index: number): void {
    if (this.itemsArray.length > 1) {
      this.itemsArray.removeAt(index);
    }
  }

  getProductById(productId: number): Product | undefined {
    return this.activeProducts.find((p) => p.productId === Number(productId));
  }

  lineUnitPrice(row: AbstractControl): number {
    const product = this.getProductById(Number(row.get('productId')?.value));
    return product ? product.unitPrice : 0;
  }

  lineAvailableStock(row: AbstractControl): number | null {
    const product = this.getProductById(Number(row.get('productId')?.value));
    return product ? product.stockQuantity : null;
  }

  lineTotal(row: AbstractControl): number {
    const qty = Math.max(0, Number(row.get('quantity')?.value) || 0);
    return Number((this.lineUnitPrice(row) * qty).toFixed(2));
  }

  exceedsPreviewStock(row: AbstractControl): boolean {
    const stock = this.lineAvailableStock(row);
    const qty = Number(row.get('quantity')?.value) || 0;
    return stock !== null && qty > stock;
  }

  hasDuplicateProducts(): boolean {
    const selectedIds = this.itemsArray.controls
      .map((ctrl) => Number(ctrl.get('productId')?.value))
      .filter((id) => id > 0);
    return new Set(selectedIds).size !== selectedIds.length;
  }

  get subtotalPreview(): number {
    const sum = this.itemsArray.controls.reduce((acc, row) => acc + this.lineTotal(row), 0);
    return Number(sum.toFixed(2));
  }

  get taxPreview(): number {
    return Number((this.subtotalPreview * this.config.taxRate).toFixed(2));
  }

  get grandTotalPreview(): number {
    return Number((this.subtotalPreview + this.taxPreview).toFixed(2));
  }

  onSubmit(): void {
    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.hasDuplicateProducts()) {
      this.errorMessage =
        'Each product should appear only once in the order. Combine quantities into a single row.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    const raw = this.form.getRawValue();

    this.orderService
      .create({
        customerId: Number(raw.customerId),
        notes: raw.notes.trim() || undefined,
        items: raw.items.map((row) => ({
          productId: Number(row['productId']),
          quantity: Math.floor(Number(row['quantity']))
        }))
      })
      .subscribe({
        next: (created) => {
          this.isSubmitting = false;
          void this.router.navigate(['/orders', created.orderId]);
        },
        error: (err: Error) => {
          this.errorMessage = err.message;
          this.isSubmitting = false;
        }
      });
  }
}
