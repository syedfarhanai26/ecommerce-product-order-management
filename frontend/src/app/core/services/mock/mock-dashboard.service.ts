import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { AppConfigService } from '../../config/app-config.service';
import { DashboardSummary, OrderStatusSummaryItem } from '../../models/dashboard.model';
import { OrderStatus } from '../../models/order.model';
import { MockDataStoreService } from './mock-data-store.service';

const ALL_STATUSES: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED'
];

@Injectable({
  providedIn: 'root'
})
export class MockDashboardService {
  constructor(
    private readonly store: MockDataStoreService,
    private readonly config: AppConfigService
  ) {}

  getSummary(): Observable<DashboardSummary> {
    const lowStockProducts = this.store.products.filter(
      (p) => p.active && p.stockQuantity <= this.config.lowStockThreshold
    );

    const statusCounts = new Map<OrderStatus, number>();
    for (const status of ALL_STATUSES) {
      statusCounts.set(status, 0);
    }
    for (const order of this.store.orders) {
      statusCounts.set(order.status, (statusCounts.get(order.status) ?? 0) + 1);
    }

    const orderStatusSummary: OrderStatusSummaryItem[] = ALL_STATUSES.map((status) => ({
      status,
      count: statusCounts.get(status) ?? 0
    }));

    const totalSalesAmount = this.store.orders
      .filter((order) => order.status !== 'CANCELLED')
      .reduce((sum, order) => sum + order.grandTotal, 0);

    const recentOrders = [...this.store.orders]
      .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
      .slice(0, 5);

    return of({
      totalProducts: this.store.products.length,
      activeProducts: this.store.products.filter((p) => p.active).length,
      totalCategories: this.store.categories.length,
      activeCategories: this.store.categories.filter((c) => c.active).length,
      totalCustomers: this.store.customers.length,
      totalOrders: this.store.orders.length,
      totalSalesAmount: Number(totalSalesAmount.toFixed(2)),
      lowStockCount: lowStockProducts.length,
      orderStatusSummary,
      recentOrders,
      lowStockProducts
    }).pipe(delay(120));
  }
}
