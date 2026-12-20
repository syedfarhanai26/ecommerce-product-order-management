import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { Category, CategoryPayload } from '../../models/category.model';
import { MockDataStoreService } from './mock-data-store.service';

@Injectable({
  providedIn: 'root'
})
export class MockCategoryService {
  constructor(private readonly store: MockDataStoreService) {}

  getAll(): Observable<Category[]> {
    const items = this.store.categories.map((cat) => ({
      ...cat,
      productCount: this.store.products.filter((p) => p.categoryId === cat.categoryId).length
    }));
    return of(items).pipe(delay(120));
  }

  getById(categoryId: number): Observable<Category> {
    const found = this.store.categories.find((c) => c.categoryId === categoryId);
    if (!found) {
      return throwError(() => new Error(`Category #${categoryId} was not found.`));
    }
    return of({
      ...found,
      productCount: this.store.products.filter((p) => p.categoryId === found.categoryId).length
    }).pipe(delay(100));
  }

  create(payload: CategoryPayload): Observable<Category> {
    const duplicate = this.store.categories.some(
      (c) => c.categoryName.trim().toLowerCase() === payload.categoryName.trim().toLowerCase()
    );
    if (duplicate) {
      return throwError(() => new Error(`Category "${payload.categoryName}" already exists.`));
    }
    const created: Category = {
      categoryId: this.store.nextCategoryId++,
      categoryName: payload.categoryName.trim(),
      description: payload.description.trim(),
      active: payload.active,
      productCount: 0
    };
    this.store.categories = [created, ...this.store.categories];
    return of({ ...created }).pipe(delay(120));
  }

  update(categoryId: number, payload: CategoryPayload): Observable<Category> {
    const index = this.store.categories.findIndex((c) => c.categoryId === categoryId);
    if (index === -1) {
      return throwError(() => new Error(`Category #${categoryId} was not found.`));
    }
    const duplicate = this.store.categories.some(
      (c) =>
        c.categoryId !== categoryId &&
        c.categoryName.trim().toLowerCase() === payload.categoryName.trim().toLowerCase()
    );
    if (duplicate) {
      return throwError(() => new Error(`Category "${payload.categoryName}" already exists.`));
    }
    const updated: Category = {
      ...this.store.categories[index],
      categoryName: payload.categoryName.trim(),
      description: payload.description.trim(),
      active: payload.active
    };
    this.store.categories[index] = updated;
    this.store.products = this.store.products.map((p) =>
      p.categoryId === categoryId ? { ...p, categoryName: updated.categoryName } : p
    );
    return of({ ...updated }).pipe(delay(120));
  }

  delete(categoryId: number): Observable<void> {
    const index = this.store.categories.findIndex((c) => c.categoryId === categoryId);
    if (index === -1) {
      return throwError(() => new Error(`Category #${categoryId} was not found.`));
    }
    const hasLinkedProducts = this.store.products.some((p) => p.categoryId === categoryId);
    if (hasLinkedProducts) {
      // Preserve referential integrity by deactivating when products reference this category
      this.store.categories[index] = { ...this.store.categories[index], active: false };
    } else {
      this.store.categories.splice(index, 1);
    }
    return of(void 0).pipe(delay(120));
  }
}
