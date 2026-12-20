import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { Product, ProductPayload } from '../../models/product.model';
import { MockDataStoreService } from './mock-data-store.service';

@Injectable({
  providedIn: 'root'
})
export class MockProductService {
  constructor(private readonly store: MockDataStoreService) {}

  getAll(): Observable<Product[]> {
    const items = this.store.products.map((product) => ({
      ...product,
      categoryName:
        this.store.categories.find((c) => c.categoryId === product.categoryId)?.categoryName ??
        product.categoryName
    }));
    return of(items).pipe(delay(120));
  }

  getById(productId: number): Observable<Product> {
    const found = this.store.products.find((p) => p.productId === productId);
    if (!found) {
      return throwError(() => new Error(`Product #${productId} was not found.`));
    }
    return of({
      ...found,
      categoryName:
        this.store.categories.find((c) => c.categoryId === found.categoryId)?.categoryName ??
        found.categoryName
    }).pipe(delay(100));
  }

  create(payload: ProductPayload): Observable<Product> {
    if (payload.unitPrice < 0 || payload.stockQuantity < 0) {
      return throwError(() => new Error('Unit price and stock quantity cannot be negative.'));
    }
    const skuExists = this.store.products.some(
      (p) => p.sku.trim().toLowerCase() === payload.sku.trim().toLowerCase()
    );
    if (skuExists) {
      return throwError(() => new Error(`SKU "${payload.sku}" already exists.`));
    }
    const category = this.store.categories.find((c) => c.categoryId === Number(payload.categoryId));
    if (!category) {
      return throwError(() => new Error('Selected category does not exist.'));
    }

    const created: Product = {
      productId: this.store.nextProductId++,
      productName: payload.productName.trim(),
      sku: payload.sku.trim().toUpperCase(),
      categoryId: category.categoryId,
      categoryName: category.categoryName,
      unitPrice: Number(payload.unitPrice),
      stockQuantity: Math.floor(Number(payload.stockQuantity)),
      active: payload.active
    };
    this.store.products = [created, ...this.store.products];
    return of({ ...created }).pipe(delay(120));
  }

  update(productId: number, payload: ProductPayload): Observable<Product> {
    const index = this.store.products.findIndex((p) => p.productId === productId);
    if (index === -1) {
      return throwError(() => new Error(`Product #${productId} was not found.`));
    }
    if (payload.unitPrice < 0 || payload.stockQuantity < 0) {
      return throwError(() => new Error('Unit price and stock quantity cannot be negative.'));
    }
    const skuExists = this.store.products.some(
      (p) => p.productId !== productId && p.sku.trim().toLowerCase() === payload.sku.trim().toLowerCase()
    );
    if (skuExists) {
      return throwError(() => new Error(`SKU "${payload.sku}" already exists.`));
    }
    const category = this.store.categories.find((c) => c.categoryId === Number(payload.categoryId));
    if (!category) {
      return throwError(() => new Error('Selected category does not exist.'));
    }

    const updated: Product = {
      ...this.store.products[index],
      productName: payload.productName.trim(),
      sku: payload.sku.trim().toUpperCase(),
      categoryId: category.categoryId,
      categoryName: category.categoryName,
      unitPrice: Number(payload.unitPrice),
      stockQuantity: Math.floor(Number(payload.stockQuantity)),
      active: payload.active
    };
    this.store.products[index] = updated;
    return of({ ...updated }).pipe(delay(120));
  }

  delete(productId: number): Observable<void> {
    const index = this.store.products.findIndex((p) => p.productId === productId);
    if (index === -1) {
      return throwError(() => new Error(`Product #${productId} was not found.`));
    }
    const usedInOrder = this.store.orders.some((order) =>
      order.items.some((item) => item.productId === productId)
    );
    if (usedInOrder) {
      // Historical order protection: deactivate instead of deleting referenced products
      this.store.products[index] = { ...this.store.products[index], active: false };
    } else {
      this.store.products.splice(index, 1);
    }
    return of(void 0).pipe(delay(120));
  }
}
