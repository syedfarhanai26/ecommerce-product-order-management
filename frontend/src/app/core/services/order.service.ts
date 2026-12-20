import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import {
  CreateOrderItemRequest,
  CreateOrderRequest,
  OrderStatusHistoryEntry,
  SalesOrder,
  UpdateOrderStatusRequest
} from '../models/order.model';
import { OrderApiService } from './api/order-api.service';
import { MockOrderService } from './mock/mock-order.service';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  constructor(
    private readonly config: AppConfigService,
    private readonly api: OrderApiService,
    private readonly mock: MockOrderService
  ) {}

  getAll(): Observable<SalesOrder[]> {
    return this.config.isMockMode ? this.mock.getAll() : this.api.getAll();
  }

  getById(orderId: number): Observable<SalesOrder> {
    return this.config.isMockMode ? this.mock.getById(orderId) : this.api.getById(orderId);
  }

  create(payload: CreateOrderRequest): Observable<SalesOrder> {
    return this.config.isMockMode ? this.mock.create(payload) : this.api.create(payload);
  }

  updateStatus(orderId: number, payload: UpdateOrderStatusRequest): Observable<SalesOrder> {
    return this.config.isMockMode
      ? this.mock.updateStatus(orderId, payload)
      : this.api.updateStatus(orderId, payload);
  }

  delete(orderId: number): Observable<void> {
    return this.config.isMockMode ? this.mock.delete(orderId) : this.api.delete(orderId);
  }

  getHistory(orderId: number): Observable<OrderStatusHistoryEntry[]> {
    return this.config.isMockMode ? this.mock.getHistory(orderId) : this.api.getHistory(orderId);
  }

  addOrderItem(orderId: number, payload: CreateOrderItemRequest): Observable<SalesOrder> {
    return this.config.isMockMode
      ? this.mock.addOrderItem(orderId, payload)
      : this.api.addOrderItem(orderId, payload);
  }

  updateOrderItemQuantity(
    orderId: number,
    orderItemId: number,
    quantity: number
  ): Observable<SalesOrder> {
    return this.config.isMockMode
      ? this.mock.updateOrderItemQuantity(orderId, orderItemId, quantity)
      : this.api.updateOrderItemQuantity(orderId, orderItemId, quantity);
  }

  removeOrderItem(orderId: number, orderItemId: number): Observable<SalesOrder> {
    return this.config.isMockMode
      ? this.mock.removeOrderItem(orderId, orderItemId)
      : this.api.removeOrderItem(orderId, orderItemId);
  }
}
