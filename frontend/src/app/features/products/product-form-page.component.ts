import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { Category } from '../../core/models/category.model';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';

@Component({
  selector: 'app-product-form-page',
  templateUrl: './product-form-page.component.html'
})
export class ProductFormPageComponent implements OnInit {
  productId: number | null = null;
  isEditMode = false;
  categories: Category[] = [];
  loading = false;
  isSubmitting = false;
  errorMessage = '';

  readonly form = this.fb.nonNullable.group({
    productName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    sku: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9_-]{2,50}$/)]],
    categoryId: [0, [Validators.required, Validators.min(1)]],
    unitPrice: [0, [Validators.required, Validators.min(0.01)]],
    stockQuantity: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    active: [true]
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly productService: ProductService,
    private readonly categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.productId = Number(idParam);
      this.isEditMode = true;
    }

    this.loading = true;
    forkJoin({
      categories: this.categoryService.getAll(),
      product: this.productId ? this.productService.getById(this.productId) : of(null)
    }).subscribe({
      next: ({ categories, product }) => {
        this.categories = categories;
        if (product) {
          this.form.patchValue({
            productName: product.productName,
            sku: product.sku,
            categoryId: product.categoryId,
            unitPrice: product.unitPrice,
            stockQuantity: product.stockQuantity,
            active: product.active
          });
        } else {
          const firstActive = categories.find((c) => c.active);
          if (firstActive) {
            this.form.patchValue({ categoryId: firstActive.categoryId });
          }
        }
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
    const raw = this.form.getRawValue();
    const payload = {
      productName: raw.productName.trim(),
      sku: raw.sku.trim().toUpperCase(),
      categoryId: Number(raw.categoryId),
      unitPrice: Number(raw.unitPrice),
      stockQuantity: Math.floor(Number(raw.stockQuantity)),
      active: raw.active
    };

    const request$ =
      this.isEditMode && this.productId !== null
        ? this.productService.update(this.productId, payload)
        : this.productService.create(payload);

    request$.subscribe({
      next: (saved) => {
        this.isSubmitting = false;
        void this.router.navigate(['/products', saved.productId]);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.isSubmitting = false;
      }
    });
  }
}
