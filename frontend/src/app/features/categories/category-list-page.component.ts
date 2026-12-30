import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config.service';
import { Category } from '../../core/models/category.model';
import { CategoryService } from '../../core/services/category.service';

@Component({
  selector: 'app-category-list-page',
  templateUrl: './category-list-page.component.html'
})
export class CategoryListPageComponent implements OnInit, OnDestroy {
  categories: Category[] = [];
  searchTerm = '';
  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' = 'ALL';

  loading = false;
  errorMessage = '';
  successMessage = '';

  pendingDelete: Category | null = null;
  deleting = false;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly categoryService: CategoryService,
    private readonly config: AppConfigService
  ) {}

  ngOnInit(): void {
    this.config.useMockData$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.loadCategories();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCategories(): void {
    this.loading = true;
    this.errorMessage = '';
    this.categoryService.getAll().subscribe({
      next: (items) => {
        this.categories = items;
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  get filteredCategories(): Category[] {
    const query = this.searchTerm.trim().toLowerCase();
    return this.categories.filter((cat) => {
      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIVE' && cat.active) ||
        (this.statusFilter === 'INACTIVE' && !cat.active);

      const matchesQuery =
        !query ||
        cat.categoryName.toLowerCase().includes(query) ||
        cat.description.toLowerCase().includes(query);

      return matchesStatus && matchesQuery;
    });
  }

  requestDelete(category: Category): void {
    this.pendingDelete = category;
    this.successMessage = '';
    this.errorMessage = '';
  }

  get deleteDialogMessage(): string {
    const name = this.pendingDelete?.categoryName ?? '';
    return `Are you sure you want to remove or deactivate category "${name}"? Categories with linked products should be preserved safely.`;
  }

  cancelDelete(): void {
    this.pendingDelete = null;
  }

  confirmDelete(): void {
    if (!this.pendingDelete || this.deleting) {
      return;
    }
    const target = this.pendingDelete;
    this.deleting = true;
    this.categoryService.delete(target.categoryId).subscribe({
      next: () => {
        this.deleting = false;
        this.pendingDelete = null;
        this.successMessage = `Category "${target.categoryName}" was deactivated or removed.`;
        this.loadCategories();
      },
      error: (err: Error) => {
        this.deleting = false;
        this.pendingDelete = null;
        this.errorMessage = err.message;
      }
    });
  }
}
