import { Injectable } from '@angular/core';
import { Observable, delay, map, of, throwError } from 'rxjs';
import { AppConfigService } from '../../config/app-config.service';
import {
  CreateOrderItemRequest,
  CreateOrderRequest,
  ORDER_STATUS_TRANSITIONS,
  OrderItem,
  OrderStatusHistoryEntry,
  SalesOrder,
  UpdateOrderStatusRequest
} from '../../models/order.model';
import { MockDataStoreService } from './mock-data-store.service';

@Injectable({
  providedIn: 'root'
})
export class MockOrderService {
  constructor(
    private readonly store: MockDataStoreService,
    private readonly config: AppConfigService
  ) {}

  getAll(): Observable<SalesOrder[]> {
    const sorted = [...this.store.orders]
      .map((order) => ({
        ...order,
        items: order.items.map((i) => ({ ...i })),
        statusHistory: order.statusHistory.map((h) => ({ ...h }))
      }))
      .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
    return of(sorted).pipe(delay(140));
  }

  getById(orderId: number): Observable<SalesOrder> {
    const found = this.store.orders.find((o) => o.orderId === orderId);
    if (!found) {
      return throwError(() => new Error(`Order #${orderId} was not found.`));
    }
    return of({
      ...found,
      items: found.items.map((i) => ({ ...i })),
      statusHistory: found.statusHistory.map((h) => ({ ...h }))
    }).pipe(delay(100));
  }

  create(payload: CreateOrderRequest): Observable<SalesOrder> {
    const customer = this.store.customers.find((c) => c.customerId === Number(payload.customerId));
    if (!customer) {
      return throwError(() => new Error('Please select a valid customer.'));
    }
    if (!payload.items || payload.items.length === 0) {
      return throwError(() => new Error('An order must contain at least one product item.'));
    }

    // Aggregate quantities per product to validate stock accurately
    const requestedByProduct = new Map<number, number>();
    for (const item of payload.items) {
      const qty = Math.floor(Number(item.quantity));
      if (!Number.isFinite(qty) || qty < 1) {
        return throwError(() => new Error('All order item quantities must be at least 1.'));
      }
      const productId = Number(item.productId);
      requestedByProduct.set(productId, (requestedByProduct.get(productId) ?? 0) + qty);
    }

    for (const [productId, totalQty] of requestedByProduct.entries()) {
      const product = this.store.products.find((p) => p.productId === productId);
      if (!product || !product.active) {
        return throwError(() => new Error(`Product #${productId} is unavailable or inactive.`));
      }
      if (product.stockQuantity < totalQty) {
        return throwError(
          () =>
            new Error(
              `Insufficient stock for "${product.productName}" (available: ${product.stockQuantity}, requested: ${totalQty}).`
            )
        );
      }
    }

    const orderId = this.store.nextOrderId++;
    const now = new Date().toISOString();
    const orderItems: OrderItem[] = [];

    for (const [productId, totalQty] of requestedByProduct.entries()) {
      const productIndex = this.store.products.findIndex((p) => p.productId === productId);
      const product = this.store.products[productIndex];
      const lineTotal = Number((product.unitPrice * totalQty).toFixed(2));
      this.store.products[productIndex] = {
        ...product,
        stockQuantity: product.stockQuantity - totalQty
      };
      orderItems.push({
        orderItemId: this.store.nextOrderItemId++,
        orderId,
        productId: product.productId,
        productName: product.productName,
        sku: product.sku,
        quantity: totalQty,
        unitPrice: product.unitPrice,
        lineTotal
      });
    }

    const subtotal = Number(orderItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
    const taxAmount = Number((subtotal * this.config.taxRate).toFixed(2));
    const grandTotal = Number((subtotal + taxAmount).toFixed(2));

    const createdOrder: SalesOrder = {
      orderId,
      customerId: customer.customerId,
      customerName: customer.customerName,
      customerEmail: customer.email,
      orderDate: now,
      status: 'PENDING',
      subtotal,
      taxAmount,
      grandTotal,
      items: orderItems,
      statusHistory: [
        {
          historyId: this.store.nextHistoryId++,
          orderId,
          previousStatus: null,
          status: 'PENDING',
          changedAt: now,
          remarks: payload.notes?.trim() || 'Order created in demo mode'
        }
      ]
    };

    this.store.orders = [createdOrder, ...this.store.orders];
    return of({
      ...createdOrder,
      items: createdOrder.items.map((i) => ({ ...i })),
      statusHistory: createdOrder.statusHistory.map((h) => ({ ...h }))
    }).pipe(delay(160));
  }

  updateStatus(orderId: number, payload: UpdateOrderStatusRequest): Observable<SalesOrder> {
    const index = this.store.orders.findIndex((o) => o.orderId === orderId);
    if (index === -1) {
      return throwError(() => new Error(`Order #${orderId} was not found.`));
    }

    const existing = this.store.orders[index];
    const allowed = ORDER_STATUS_TRANSITIONS[existing.status] ?? [];
    if (!allowed.includes(payload.status)) {
      return throwError(
        () =>
          new Error(
            `Cannot change order status from ${existing.status} to ${payload.status}.`
          )
      );
    }

    // Restore stock in demo mode when cancelling an active order
    if (payload.status === 'CANCELLED') {
      for (const item of existing.items) {
        const productIndex = this.store.products.findIndex((p) => p.productId === item.productId);
        if (productIndex !== -1) {
          const prod = this.store.products[productIndex];
          this.store.products[productIndex] = {
            ...prod,
            stockQuantity: prod.stockQuantity + item.quantity
          };
        }
      }
    }

    const historyEntry: OrderStatusHistoryEntry = {
      historyId: this.store.nextHistoryId++,
      orderId,
      previousStatus: existing.status,
      status: payload.status,
      changedAt: new Date().toISOString(),
      remarks:
        payload.remarks?.trim() ||
        (payload.status === 'CANCELLED'
          ? 'Order cancelled; reserved demo stock restored'
          : `Status updated to ${payload.status}`)
    };

    const updated: SalesOrder = {
      ...existing,
      status: payload.status,
      statusHistory: [...existing.statusHistory, historyEntry]
    };
    this.store.orders[index] = updated;

    return of({
      ...updated,
      items: updated.items.map((i) => ({ ...i })),
      statusHistory: updated.statusHistory.map((h) => ({ ...h }))
    }).pipe(delay(140));
  }

  delete(orderId: number): Observable<void> {
    return this.updateStatus(orderId, {
      status: 'CANCELLED',
      remarks: 'Cancelled via delete action'
    }).pipe(map(() => void 0));
  }

  getHistory(orderId: number): Observable<OrderStatusHistoryEntry[]> {
    const found = this.store.orders.find((o) => o.orderId === orderId);
    if (!found) {
      return throwError(() => new Error(`Order #${orderId} was not found.`));
    }
    return of(found.statusHistory.map((h) => ({ ...h }))).pipe(delay(100));
  }

  addOrderItem(orderId: number, payload: CreateOrderItemRequest): Observable<SalesOrder> {
    const index = this.store.orders.findIndex((o) => o.orderId === orderId);
    if (index === -1) {
      return throwError(() => new Error(`Order #${orderId} was not found.`));
    }
    const order = this.store.orders[index];
    if (order.status !== 'PENDING') {
      return throwError(() => new Error('Items can only be modified while the order is PENDING.'));
    }
    const qty = Math.floor(Number(payload.quantity));
    if (!Number.isFinite(qty) || qty < 1) {
      return throwError(() => new Error('Quantity must be at least 1.'));
    }
    const pIdx = this.store.products.findIndex((p) => p.productId === Number(payload.productId));
    if (pIdx === -1 || !this.store.products[pIdx].active) {
      return throwError(() => new Error('Selected product is unavailable or inactive.'));
    }
    const product = this.store.products[pIdx];
    if (product.stockQuantity < qty) {
      return throwError(
        () => new Error(`Insufficient stock for "${product.productName}" (available: ${product.stockQuantity}).`)
      );
    }

    this.store.products[pIdx] = { ...product, stockQuantity: product.stockQuantity - qty };
    const existingItem = order.items.find((i) => i.productId === product.productId);
    if (existingItem) {
      existingItem.quantity += qty;
      existingItem.lineTotal = Number((existingItem.unitPrice * existingItem.quantity).toFixed(2));
    } else {
      order.items.push({
        orderItemId: this.store.nextOrderItemId++,
        orderId,
        productId: product.productId,
        productName: product.productName,
        sku: product.sku,
        quantity: qty,
        unitPrice: product.unitPrice,
        lineTotal: Number((product.unitPrice * qty).toFixed(2))
      });
    }
    return of(this.recalculateMockOrder(order)).pipe(delay(120));
  }

  updateOrderItemQuantity(
    orderId: number,
    orderItemId: number,
    quantity: number
  ): Observable<SalesOrder> {
    const index = this.store.orders.findIndex((o) => o.orderId === orderId);
    if (index === -1) {
      return throwError(() => new Error(`Order #${orderId} was not found.`));
    }
    const order = this.store.orders[index];
    if (order.status !== 'PENDING') {
      return throwError(() => new Error('Items can only be modified while the order is PENDING.'));
    }
    const item = order.items.find((i) => i.orderItemId === orderItemId);
    if (!item) {
      return throwError(() => new Error(`Order item #${orderItemId} was not found.`));
    }
    const newQty = Math.floor(Number(quantity));
    if (!Number.isFinite(newQty) || newQty < 1) {
      return throwError(() => new Error('Quantity must be at least 1.'));
    }
    const delta = newQty - item.quantity;
    const pIdx = this.store.products.findIndex((p) => p.productId === item.productId);
    if (pIdx !== -1) {
      const product = this.store.products[pIdx];
      if (delta > 0 && product.stockQuantity < delta) {
        return throwError(
          () => new Error(`Insufficient stock for "${product.productName}" (available: ${product.stockQuantity}).`)
        );
      }
      this.store.products[pIdx] = { ...product, stockQuantity: product.stockQuantity - delta };
    }
    item.quantity = newQty;
    item.lineTotal = Number((item.unitPrice * newQty).toFixed(2));
    return of(this.recalculateMockOrder(order)).pipe(delay(120));
  }

  removeOrderItem(orderId: number, orderItemId: number): Observable<SalesOrder> {
    const index = this.store.orders.findIndex((o) => o.orderId === orderId);
    if (index === -1) {
      return throwError(() => new Error(`Order #${orderId} was not found.`));
    }
    const order = this.store.orders[index];
    if (order.status !== 'PENDING') {
      return throwError(() => new Error('Items can only be modified while the order is PENDING.'));
    }
    if (order.items.length <= 1) {
      return throwError(() => new Error('An order must retain at least one item. Cancel the order instead.'));
    }
    const itemIdx = order.items.findIndex((i) => i.orderItemId === orderItemId);
    if (itemIdx === -1) {
      return throwError(() => new Error(`Order item #${orderItemId} was not found.`));
    }
    const [removed] = order.items.splice(itemIdx, 1);
    const pIdx = this.store.products.findIndex((p) => p.productId === removed.productId);
    if (pIdx !== -1) {
      const product = this.store.products[pIdx];
      this.store.products[pIdx] = {
        ...product,
        stockQuantity: product.stockQuantity + removed.quantity
      };
    }
    return of(this.recalculateMockOrder(order)).pipe(delay(120));
  }

  private recalculateMockOrder(order: SalesOrder): SalesOrder {
    order.subtotal = Number(order.items.reduce((sum, i) => sum + i.lineTotal, 0).toFixed(2));
    order.taxAmount = Number((order.subtotal * this.config.taxRate).toFixed(2));
    order.grandTotal = Number((order.subtotal + order.taxAmount).toFixed(2));
    return {
      ...order,
      items: order.items.map((i) => ({ ...i })),
      statusHistory: order.statusHistory.map((h) => ({ ...h }))
    };
  }
}
