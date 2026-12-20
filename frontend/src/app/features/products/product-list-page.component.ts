import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, forkJoin, takeUntil } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config.service';
import { Category } from '../../core/models/category.model';
import { Product } from '../../core/models/product.model';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';

@Component({
  selector: 'app-product-list-page',
  templateUrl: './product-list-page.component.html'
})
export class ProductListPageComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  categories: Category[] = [];

  searchTerm = '';
  selectedCategoryId = 'ALL';
  statusFilter: 'ALL' | 'ACTIVE' | 'INACTIVE' | 'LOW_STOCK' = 'ALL';

  loading = false;
  errorMessage = '';
  successMessage = '';

  pendingDelete: Product | null = null;
  deleting = false;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly productService: ProductService,
    private readonly categoryService: CategoryService,
    private readonly config: AppConfigService
  ) {}

  ngOnInit(): void {
    this.config.useMockData$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.loadData();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadData(): void {
    this.loading = true;
    this.errorMessage = '';
    forkJoin({
      products: this.productService.getAll(),
      categories: this.categoryService.getAll()
    }).subscribe({
      next: ({ products, categories }) => {
        this.categories = categories;
        this.products = products.map((p) => ({
          ...p,
          categoryName:
            p.categoryName ||
            categories.find((c) => c.categoryId === p.categoryId)?.categoryName ||
            `Category #${p.categoryId}`
        }));
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  get filteredProducts(): Product[] {
    const query = this.searchTerm.trim().toLowerCase();
    return this.products.filter((product) => {
      const matchesCategory =
        this.selectedCategoryId === 'ALL' ||
        product.categoryId === Number(this.selectedCategoryId);

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'ACTIVE' && product.active) ||
        (this.statusFilter === 'INACTIVE' && !product.active) ||
        (this.statusFilter === 'LOW_STOCK' &&
          product.active &&
          product.stockQuantity <= this.config.lowStockThreshold);

      const matchesQuery =
        !query ||
        product.productName.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query);

      return matchesCategory && matchesStatus && matchesQuery;
    });
  }

  stockTone(product: Product): 'success' | 'warning' | 'danger' {
    if (product.stockQuantity === 0) {
      return 'danger';
    }
    if (product.stockQuantity <= this.config.lowStockThreshold) {
      return 'warning';
    }
    return 'success';
  }

  requestDelete(product: Product): void {
    this.pendingDelete = product;
    this.successMessage = '';
    this.errorMessage = '';
  }

  get deleteDialogMessage(): string {
    const name = this.pendingDelete?.productName ?? '';
    return `Are you sure you want to deactivate or remove "${name}"? Products referenced in historical orders must remain preserved as inactive.`;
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
    this.productService.delete(target.productId).subscribe({
      next: () => {
        this.deleting = false;
        this.pendingDelete = null;
        this.successMessage = `Product "${target.productName}" (${target.sku}) was deactivated or removed.`;
        this.loadData();
      },
      error: (err: Error) => {
        this.deleting = false;
        this.pendingDelete = null;
        this.errorMessage = err.message;
      }
    });
  }
}
