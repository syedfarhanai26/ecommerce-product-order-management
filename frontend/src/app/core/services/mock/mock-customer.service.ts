import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { Customer, CustomerPayload } from '../../models/customer.model';
import { MockDataStoreService } from './mock-data-store.service';

@Injectable({
  providedIn: 'root'
})
export class MockCustomerService {
  constructor(private readonly store: MockDataStoreService) {}

  getAll(): Observable<Customer[]> {
    return of(this.store.customers.map((c) => ({ ...c }))).pipe(delay(120));
  }

  getById(customerId: number): Observable<Customer> {
    const found = this.store.customers.find((c) => c.customerId === customerId);
    if (!found) {
      return throwError(() => new Error(`Customer #${customerId} was not found.`));
    }
    return of({ ...found }).pipe(delay(100));
  }

  create(payload: CustomerPayload): Observable<Customer> {
    const emailExists = this.store.customers.some(
      (c) => c.email.trim().toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (emailExists) {
      return throwError(() => new Error(`Email "${payload.email}" is already registered.`));
    }
    const created: Customer = {
      customerId: this.store.nextCustomerId++,
      customerName: payload.customerName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      address: payload.address.trim()
    };
    this.store.customers = [created, ...this.store.customers];
    return of({ ...created }).pipe(delay(120));
  }

  update(customerId: number, payload: CustomerPayload): Observable<Customer> {
    const index = this.store.customers.findIndex((c) => c.customerId === customerId);
    if (index === -1) {
      return throwError(() => new Error(`Customer #${customerId} was not found.`));
    }
    const emailExists = this.store.customers.some(
      (c) => c.customerId !== customerId && c.email.trim().toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (emailExists) {
      return throwError(() => new Error(`Email "${payload.email}" is already registered.`));
    }
    const updated: Customer = {
      ...this.store.customers[index],
      customerName: payload.customerName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      address: payload.address.trim()
    };
    this.store.customers[index] = updated;
    this.store.orders = this.store.orders.map((order) =>
      order.customerId === customerId
        ? { ...order, customerName: updated.customerName, customerEmail: updated.email }
        : order
    );
    return of({ ...updated }).pipe(delay(120));
  }

  delete(customerId: number): Observable<void> {
    const index = this.store.customers.findIndex((c) => c.customerId === customerId);
    if (index === -1) {
      return throwError(() => new Error(`Customer #${customerId} was not found.`));
    }
    const hasOrders = this.store.orders.some((o) => o.customerId === customerId);
    if (hasOrders) {
      return throwError(
        () => new Error('Customer has existing orders and cannot be deleted.')
      );
    }
    this.store.customers.splice(index, 1);
    return of(void 0).pipe(delay(120));
  }
}
