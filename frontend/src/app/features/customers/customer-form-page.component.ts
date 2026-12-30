import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerService } from '../../core/services/customer.service';

@Component({
  selector: 'app-customer-form-page',
  templateUrl: './customer-form-page.component.html'
})
export class CustomerFormPageComponent implements OnInit {
  customerId: number | null = null;
  isEditMode = false;
  loading = false;
  isSubmitting = false;
  errorMessage = '';

  readonly form = this.fb.nonNullable.group({
    customerName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s()]{7,20}$/)]],
    address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(300)]]
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly customerService: CustomerService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.customerId = Number(idParam);
      this.isEditMode = true;
      this.loadCustomer(this.customerId);
    }
  }

  private loadCustomer(id: number): void {
    this.loading = true;
    this.errorMessage = '';
    this.customerService.getById(id).subscribe({
      next: (customer) => {
        this.form.patchValue({
          customerName: customer.customerName,
          email: customer.email,
          phone: customer.phone,
          address: customer.address
        });
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.isSubmitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    const payload = this.form.getRawValue();

    const request$ =
      this.isEditMode && this.customerId !== null
        ? this.customerService.update(this.customerId, payload)
        : this.customerService.create(payload);

    request$.subscribe({
      next: (saved) => {
        this.isSubmitting = false;
        void this.router.navigate(['/customers', saved.customerId]);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.isSubmitting = false;
      }
    });
  }
}
