import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import { Category, CategoryPayload } from '../models/category.model';
import { CategoryApiService } from './api/category-api.service';
import { MockCategoryService } from './mock/mock-category.service';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  constructor(
    private readonly config: AppConfigService,
    private readonly api: CategoryApiService,
    private readonly mock: MockCategoryService
  ) {}

  getAll(): Observable<Category[]> {
    return this.config.isMockMode ? this.mock.getAll() : this.api.getAll();
  }

  getById(categoryId: number): Observable<Category> {
    return this.config.isMockMode ? this.mock.getById(categoryId) : this.api.getById(categoryId);
  }

  create(payload: CategoryPayload): Observable<Category> {
    return this.config.isMockMode ? this.mock.create(payload) : this.api.create(payload);
  }

  update(categoryId: number, payload: CategoryPayload): Observable<Category> {
    return this.config.isMockMode
      ? this.mock.update(categoryId, payload)
      : this.api.update(categoryId, payload);
  }

  delete(categoryId: number): Observable<void> {
    return this.config.isMockMode ? this.mock.delete(categoryId) : this.api.delete(categoryId);
  }
}
