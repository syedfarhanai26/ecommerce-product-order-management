import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import { Customer, CustomerPayload } from '../models/customer.model';
import { CustomerApiService } from './api/customer-api.service';
import { MockCustomerService } from './mock/mock-customer.service';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  constructor(
    private readonly config: AppConfigService,
    private readonly api: CustomerApiService,
    private readonly mock: MockCustomerService
  ) {}

  getAll(): Observable<Customer[]> {
    return this.config.isMockMode ? this.mock.getAll() : this.api.getAll();
  }

  getById(customerId: number): Observable<Customer> {
    return this.config.isMockMode ? this.mock.getById(customerId) : this.api.getById(customerId);
  }

  create(payload: CustomerPayload): Observable<Customer> {
    return this.config.isMockMode ? this.mock.create(payload) : this.api.create(payload);
  }

  update(customerId: number, payload: CustomerPayload): Observable<Customer> {
    return this.config.isMockMode
      ? this.mock.update(customerId, payload)
      : this.api.update(customerId, payload);
  }

  delete(customerId: number): Observable<void> {
    return this.config.isMockMode ? this.mock.delete(customerId) : this.api.delete(customerId);
  }
}
