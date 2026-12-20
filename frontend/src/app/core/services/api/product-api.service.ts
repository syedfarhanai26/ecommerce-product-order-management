import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AppConfigService } from '../../config/app-config.service';
import {
  Product,
  ProductDto,
  ProductPayload,
  mapProductFromDto
} from '../../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductApiService {
  constructor(
    private readonly http: HttpClient,
    private readonly config: AppConfigService
  ) {}

  private get baseUrl(): string {
    return `${this.config.apiBaseUrl}/products`;
  }

  getAll(): Observable<Product[]> {
    return this.http
      .get<ProductDto[]>(this.baseUrl)
      .pipe(map((items) => (items ?? []).map(mapProductFromDto)));
  }

  getById(productId: number): Observable<Product> {
    return this.http
      .get<ProductDto>(`${this.baseUrl}/${productId}`)
      .pipe(map(mapProductFromDto));
  }

  create(payload: ProductPayload): Observable<Product> {
    return this.http
      .post<ProductDto>(this.baseUrl, payload)
      .pipe(map(mapProductFromDto));
  }

  update(productId: number, payload: ProductPayload): Observable<Product> {
    return this.http
      .put<ProductDto>(`${this.baseUrl}/${productId}`, payload)
      .pipe(map(mapProductFromDto));
  }

  delete(productId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${productId}`);
  }
}
