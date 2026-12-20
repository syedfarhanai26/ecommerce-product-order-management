import { OrderStatus, SalesOrder } from './order.model';
import { Product } from './product.model';

export interface OrderStatusSummaryItem {
  status: OrderStatus;
  count: number;
}

export interface DashboardSummary {
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  activeCategories: number;
  totalCustomers: number;
  totalOrders: number;
  totalSalesAmount: number;
  lowStockCount: number;
  orderStatusSummary: OrderStatusSummaryItem[];
  recentOrders: SalesOrder[];
  lowStockProducts: Product[];
}
