import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import { Product, ProductPayload } from '../models/product.model';
import { ProductApiService } from './api/product-api.service';
import { MockProductService } from './mock/mock-product.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  constructor(
    private readonly config: AppConfigService,
    private readonly api: ProductApiService,
    private readonly mock: MockProductService
  ) {}

  getAll(): Observable<Product[]> {
    return this.config.isMockMode ? this.mock.getAll() : this.api.getAll();
  }

  getById(productId: number): Observable<Product> {
    return this.config.isMockMode ? this.mock.getById(productId) : this.api.getById(productId);
  }

  create(payload: ProductPayload): Observable<Product> {
    return this.config.isMockMode ? this.mock.create(payload) : this.api.create(payload);
  }

  update(productId: number, payload: ProductPayload): Observable<Product> {
    return this.config.isMockMode
      ? this.mock.update(productId, payload)
      : this.api.update(productId, payload);
  }

  delete(productId: number): Observable<void> {
    return this.config.isMockMode ? this.mock.delete(productId) : this.api.delete(productId);
  }
}
