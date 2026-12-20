import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config.service';
import { OrderStatus, SalesOrder } from '../../core/models/order.model';
import { OrderService } from '../../core/services/order.service';
import { getOrderStatusTone } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-order-list-page',
  templateUrl: './order-list-page.component.html'
})
export class OrderListPageComponent implements OnInit, OnDestroy {
  orders: SalesOrder[] = [];
  searchTerm = '';
  statusFilter: 'ALL' | OrderStatus = 'ALL';

  loading = false;
  errorMessage = '';

  readonly statuses: OrderStatus[] = [
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED'
  ];

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly orderService: OrderService,
    private readonly config: AppConfigService
  ) {}

  ngOnInit(): void {
    this.config.useMockData$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.loadOrders();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';
    this.orderService.getAll().subscribe({
      next: (items) => {
        this.orders = items;
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  get filteredOrders(): SalesOrder[] {
    const query = this.searchTerm.trim().toLowerCase();
    return this.orders.filter((order) => {
      const matchesStatus = this.statusFilter === 'ALL' || order.status === this.statusFilter;
      const matchesQuery =
        !query ||
        String(order.orderId).includes(query) ||
        (order.customerName ?? '').toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }

  statusTone(status: string) {
    return getOrderStatusTone(status);
  }
}
