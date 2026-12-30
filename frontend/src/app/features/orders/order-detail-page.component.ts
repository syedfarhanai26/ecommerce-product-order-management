import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  ORDER_STATUS_TRANSITIONS,
  OrderItem,
  OrderStatus,
  SalesOrder
} from '../../core/models/order.model';
import { Product } from '../../core/models/product.model';
import { OrderService } from '../../core/services/order.service';
import { ProductService } from '../../core/services/product.service';
import { getOrderStatusTone } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-order-detail-page',
  templateUrl: './order-detail-page.component.html'
})
export class OrderDetailPageComponent implements OnInit, OnDestroy {
  order: SalesOrder | null = null;
  activeProducts: Product[] = [];
  currentOrderId = 0;
  loading = false;
  errorMessage = '';
  successMessage = '';

  pendingStatusTarget: OrderStatus | null = null;
  updatingStatus = false;

  newProductId = 0;
  newProductQuantity = 1;
  itemBusy = false;
  itemQuantities: Record<number, number> = {};

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly route: ActivatedRoute,
    private readonly orderService: OrderService,
    private readonly productService: ProductService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const orderId = Number(params.get('id'));
      this.currentOrderId = orderId;
      this.loadOrder(orderId);
    });
    this.loadActiveProducts();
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
        this.applyOrder(order);
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  private loadActiveProducts(): void {
    this.productService.getAll().subscribe({
      next: (products) => {
        this.activeProducts = products.filter((p) => p.active);
      },
      error: () => {
        this.activeProducts = [];
      }
    });
  }

  private applyOrder(order: SalesOrder): void {
    this.order = order;
    this.itemQuantities = {};
    for (const item of order.items) {
      this.itemQuantities[item.orderItemId] = item.quantity;
    }
  }

  get isPendingOrder(): boolean {
    return this.order?.status === 'PENDING';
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

  addItemToPendingOrder(): void {
    if (!this.order || !this.isPendingOrder || this.itemBusy) {
      return;
    }
    const productId = Number(this.newProductId);
    const quantity = Math.floor(Number(this.newProductQuantity));
    if (productId < 1 || !Number.isFinite(quantity) || quantity < 1) {
      this.errorMessage = 'Select an active product and enter a quantity of at least 1.';
      return;
    }

    this.itemBusy = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.orderService.addOrderItem(this.order.orderId, { productId, quantity }).subscribe({
      next: (updated) => {
        this.applyOrder(updated);
        this.newProductId = 0;
        this.newProductQuantity = 1;
        this.itemBusy = false;
        this.successMessage = 'Order item added and totals recalculated.';
        this.loadActiveProducts();
      },
      error: (err: Error) => {
        this.itemBusy = false;
        this.errorMessage = err.message;
      }
    });
  }

  updateItemQuantity(item: OrderItem): void {
    if (!this.order || !this.isPendingOrder || this.itemBusy) {
      return;
    }
    const nextQty = Math.floor(Number(this.itemQuantities[item.orderItemId]));
    if (!Number.isFinite(nextQty) || nextQty < 1) {
      this.errorMessage = 'Item quantity must be at least 1.';
      return;
    }

    this.itemBusy = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.orderService
      .updateOrderItemQuantity(this.order.orderId, item.orderItemId, nextQty)
      .subscribe({
        next: (updated) => {
          this.applyOrder(updated);
          this.itemBusy = false;
          this.successMessage = `Updated quantity for "${item.productName ?? 'item'}" and recalculated totals.`;
          this.loadActiveProducts();
        },
        error: (err: Error) => {
          this.itemBusy = false;
          this.itemQuantities[item.orderItemId] = item.quantity;
          this.errorMessage = err.message;
        }
      });
  }

  removeItem(item: OrderItem): void {
    if (!this.order || !this.isPendingOrder || this.itemBusy) {
      return;
    }
    this.itemBusy = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.orderService.removeOrderItem(this.order.orderId, item.orderItemId).subscribe({
      next: (updated) => {
        this.applyOrder(updated);
        this.itemBusy = false;
        this.successMessage = `Removed "${item.productName ?? 'item'}" and recalculated order totals.`;
        this.loadActiveProducts();
      },
      error: (err: Error) => {
        this.itemBusy = false;
        this.errorMessage = err.message;
      }
    });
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
          this.applyOrder(updated);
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
