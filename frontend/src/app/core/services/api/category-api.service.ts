import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AppConfigService } from '../../config/app-config.service';
import {
  Category,
  CategoryDto,
  CategoryPayload,
  mapCategoryFromDto
} from '../../models/category.model';

@Injectable({
  providedIn: 'root'
})
export class CategoryApiService {
  constructor(
    private readonly http: HttpClient,
    private readonly config: AppConfigService
  ) {}

  private get baseUrl(): string {
    return `${this.config.apiBaseUrl}/categories`;
  }

  getAll(): Observable<Category[]> {
    return this.http
      .get<CategoryDto[]>(this.baseUrl)
      .pipe(map((items) => (items ?? []).map(mapCategoryFromDto)));
  }

  getById(categoryId: number): Observable<Category> {
    return this.http
      .get<CategoryDto>(`${this.baseUrl}/${categoryId}`)
      .pipe(map(mapCategoryFromDto));
  }

  create(payload: CategoryPayload): Observable<Category> {
    return this.http
      .post<CategoryDto>(this.baseUrl, payload)
      .pipe(map(mapCategoryFromDto));
  }

  update(categoryId: number, payload: CategoryPayload): Observable<Category> {
    return this.http
      .put<CategoryDto>(`${this.baseUrl}/${categoryId}`, payload)
      .pipe(map(mapCategoryFromDto));
  }

  delete(categoryId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${categoryId}`);
  }
}
