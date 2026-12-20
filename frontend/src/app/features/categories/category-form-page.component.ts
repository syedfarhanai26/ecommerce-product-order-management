import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CategoryService } from '../../core/services/category.service';

@Component({
  selector: 'app-category-form-page',
  templateUrl: './category-form-page.component.html'
})
export class CategoryFormPageComponent implements OnInit {
  categoryId: number | null = null;
  isEditMode = false;
  loading = false;
  isSubmitting = false;
  errorMessage = '';

  readonly form = this.fb.nonNullable.group({
    categoryName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(500)]],
    active: [true]
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly categoryService: CategoryService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.categoryId = Number(idParam);
      this.isEditMode = true;
      this.loadCategory(this.categoryId);
    }
  }

  private loadCategory(id: number): void {
    this.loading = true;
    this.errorMessage = '';
    this.categoryService.getById(id).subscribe({
      next: (cat) => {
        this.form.patchValue({
          categoryName: cat.categoryName,
          description: cat.description,
          active: cat.active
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
      this.isEditMode && this.categoryId !== null
        ? this.categoryService.update(this.categoryId, payload)
        : this.categoryService.create(payload);

    request$.subscribe({
      next: (saved) => {
        this.isSubmitting = false;
        void this.router.navigate(['/categories', saved.categoryId]);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.isSubmitting = false;
      }
    });
  }
}
