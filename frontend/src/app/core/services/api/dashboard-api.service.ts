import { Injectable } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { AppConfigService } from '../../config/app-config.service';
import { DashboardSummary, OrderStatusSummaryItem } from '../../models/dashboard.model';
import { OrderStatus } from '../../models/order.model';
import { CategoryApiService } from './category-api.service';
import { CustomerApiService } from './customer-api.service';
import { OrderApiService } from './order-api.service';
import { ProductApiService } from './product-api.service';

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
export class DashboardApiService {
  constructor(
    private readonly categoryApi: CategoryApiService,
    private readonly productApi: ProductApiService,
    private readonly customerApi: CustomerApiService,
    private readonly orderApi: OrderApiService,
    private readonly config: AppConfigService
  ) {}

  getSummary(): Observable<DashboardSummary> {
    return forkJoin({
      categories: this.categoryApi.getAll(),
      products: this.productApi.getAll(),
      customers: this.customerApi.getAll(),
      orders: this.orderApi.getAll()
    }).pipe(
      map(({ categories, products, customers, orders }) => {
        const lowStockProducts = products.filter(
          (product) => product.active && product.stockQuantity <= this.config.lowStockThreshold
        );

        const statusCounts = new Map<OrderStatus, number>();
        for (const status of ALL_STATUSES) {
          statusCounts.set(status, 0);
        }
        for (const order of orders) {
          statusCounts.set(order.status, (statusCounts.get(order.status) ?? 0) + 1);
        }

        const orderStatusSummary: OrderStatusSummaryItem[] = ALL_STATUSES.map((status) => ({
          status,
          count: statusCounts.get(status) ?? 0
        }));

        const totalSalesAmount = orders
          .filter((order) => order.status !== 'CANCELLED')
          .reduce((sum, order) => sum + order.grandTotal, 0);

        const recentOrders = [...orders]
          .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
          .slice(0, 5);

        return {
          totalProducts: products.length,
          activeProducts: products.filter((p) => p.active).length,
          totalCategories: categories.length,
          activeCategories: categories.filter((c) => c.active).length,
          totalCustomers: customers.length,
          totalOrders: orders.length,
          totalSalesAmount: Number(totalSalesAmount.toFixed(2)),
          lowStockCount: lowStockProducts.length,
          orderStatusSummary,
          recentOrders,
          lowStockProducts: lowStockProducts.slice(0, 5)
        };
      })
    );
  }
}
