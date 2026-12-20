import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AppConfigService } from '../../config/app-config.service';
import {
  Customer,
  CustomerDto,
  CustomerPayload,
  mapCustomerFromDto
} from '../../models/customer.model';

@Injectable({
  providedIn: 'root'
})
export class CustomerApiService {
  constructor(
    private readonly http: HttpClient,
    private readonly config: AppConfigService
  ) {}

  private get baseUrl(): string {
    return `${this.config.apiBaseUrl}/customers`;
  }

  getAll(): Observable<Customer[]> {
    return this.http
      .get<CustomerDto[]>(this.baseUrl)
      .pipe(map((items) => (items ?? []).map(mapCustomerFromDto)));
  }

  getById(customerId: number): Observable<Customer> {
    return this.http
      .get<CustomerDto>(`${this.baseUrl}/${customerId}`)
      .pipe(map(mapCustomerFromDto));
  }

  create(payload: CustomerPayload): Observable<Customer> {
    return this.http
      .post<CustomerDto>(this.baseUrl, payload)
      .pipe(map(mapCustomerFromDto));
  }

  update(customerId: number, payload: CustomerPayload): Observable<Customer> {
    return this.http
      .put<CustomerDto>(`${this.baseUrl}/${customerId}`, payload)
      .pipe(map(mapCustomerFromDto));
  }

  delete(customerId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${customerId}`);
  }
}
