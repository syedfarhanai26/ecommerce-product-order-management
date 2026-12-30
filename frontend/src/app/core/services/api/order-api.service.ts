import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AppConfigService } from '../../config/app-config.service';
import {
  CreateOrderItemRequest,
  CreateOrderRequest,
  OrderStatusHistoryDto,
  OrderStatusHistoryEntry,
  SalesOrder,
  SalesOrderDto,
  UpdateOrderStatusRequest,
  mapOrderFromDto
} from '../../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class OrderApiService {
  constructor(
    private readonly http: HttpClient,
    private readonly config: AppConfigService
  ) {}

  private get baseUrl(): string {
    return `${this.config.apiBaseUrl}/orders`;
  }

  getAll(): Observable<SalesOrder[]> {
    return this.http
      .get<SalesOrderDto[]>(this.baseUrl)
      .pipe(map((items) => (items ?? []).map(mapOrderFromDto)));
  }

  getById(orderId: number): Observable<SalesOrder> {
    return this.http
      .get<SalesOrderDto>(`${this.baseUrl}/${orderId}`)
      .pipe(map(mapOrderFromDto));
  }

  create(payload: CreateOrderRequest): Observable<SalesOrder> {
    return this.http
      .post<SalesOrderDto>(this.baseUrl, payload)
      .pipe(map(mapOrderFromDto));
  }

  updateStatus(orderId: number, payload: UpdateOrderStatusRequest): Observable<SalesOrder> {
    return this.http
      .patch<SalesOrderDto>(`${this.baseUrl}/${orderId}/status`, payload)
      .pipe(map(mapOrderFromDto));
  }

  delete(orderId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${orderId}`);
  }

  getHistory(orderId: number): Observable<OrderStatusHistoryEntry[]> {
    return this.http.get<OrderStatusHistoryDto[]>(`${this.baseUrl}/${orderId}/history`).pipe(
      map((entries) =>
        (entries ?? []).map((entry) => ({
          historyId: entry.historyId ?? entry.id ?? 0,
          orderId: entry.orderId ?? orderId,
          previousStatus: entry.previousStatus ?? null,
          status: entry.status ?? 'PENDING',
          changedAt: entry.changedAt ?? '',
          remarks: entry.remarks
        }))
      )
    );
  }

  addOrderItem(orderId: number, payload: CreateOrderItemRequest): Observable<SalesOrder> {
    return this.http
      .post<SalesOrderDto>(`${this.baseUrl}/${orderId}/items`, payload)
      .pipe(map(mapOrderFromDto));
  }

  updateOrderItemQuantity(
    orderId: number,
    orderItemId: number,
    quantity: number
  ): Observable<SalesOrder> {
    return this.http
      .patch<SalesOrderDto>(`${this.baseUrl}/${orderId}/items/${orderItemId}`, { quantity })
      .pipe(map(mapOrderFromDto));
  }

  removeOrderItem(orderId: number, orderItemId: number): Observable<SalesOrder> {
    return this.http
      .delete<SalesOrderDto>(`${this.baseUrl}/${orderId}/items/${orderItemId}`)
      .pipe(map(mapOrderFromDto));
  }
}
