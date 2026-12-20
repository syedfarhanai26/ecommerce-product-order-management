import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  ORDER_STATUS_TRANSITIONS,
  OrderStatus,
  SalesOrder
} from '../../core/models/order.model';
import { OrderService } from '../../core/services/order.service';
import { getOrderStatusTone } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-order-detail-page',
  templateUrl: './order-detail-page.component.html'
})
export class OrderDetailPageComponent implements OnInit, OnDestroy {
  order: SalesOrder | null = null;
  currentOrderId = 0;
  loading = false;
  errorMessage = '';
  successMessage = '';

  pendingStatusTarget: OrderStatus | null = null;
  updatingStatus = false;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly route: ActivatedRoute,
    private readonly orderService: OrderService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const orderId = Number(params.get('id'));
      this.currentOrderId = orderId;
      this.loadOrder(orderId);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadOrder(orderId: number): void {
    this.loading = true;
    this.errorMessage = '';
    this.orderService.getById(orderId).subscribe({
      next: (order) => {
        this.order = order;
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  get allowedNextStatuses(): OrderStatus[] {
    if (!this.order) {
      return [];
    }
    return ORDER_STATUS_TRANSITIONS[this.order.status] ?? [];
  }

  statusTone(status: string) {
    return getOrderStatusTone(status);
  }

  requestStatusChange(nextStatus: OrderStatus): void {
    this.pendingStatusTarget = nextStatus;
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelStatusDialog(): void {
    this.pendingStatusTarget = null;
  }

  confirmStatusChange(remarks: string): void {
    if (!this.order || !this.pendingStatusTarget || this.updatingStatus) {
      return;
    }

    const nextStatus = this.pendingStatusTarget;
    this.updatingStatus = true;

    this.orderService
      .updateStatus(this.order.orderId, {
        status: nextStatus,
        remarks: remarks.trim() || undefined
      })
      .subscribe({
        next: (updated) => {
          this.order = updated;
          this.updatingStatus = false;
          this.pendingStatusTarget = null;
          this.successMessage = `Order #${updated.orderId} status updated to ${updated.status}.`;
        },
        error: (err: Error) => {
          this.updatingStatus = false;
          this.pendingStatusTarget = null;
          this.errorMessage = err.message;
        }
      });
  }
}
