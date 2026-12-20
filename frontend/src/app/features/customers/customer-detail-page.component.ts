import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Customer } from '../../core/models/customer.model';
import { SalesOrder } from '../../core/models/order.model';
import { CustomerService } from '../../core/services/customer.service';
import { OrderService } from '../../core/services/order.service';
import { getOrderStatusTone } from '../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-customer-detail-page',
  templateUrl: './customer-detail-page.component.html'
})
export class CustomerDetailPageComponent implements OnInit {
  customer: Customer | null = null;
  customerOrders: SalesOrder[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly customerService: CustomerService,
    private readonly orderService: OrderService
  ) {}

  ngOnInit(): void {
    const customerId = Number(this.route.snapshot.paramMap.get('id'));
    this.loading = true;
    forkJoin({
      customer: this.customerService.getById(customerId),
      orders: this.orderService.getAll()
    }).subscribe({
      next: ({ customer, orders }) => {
        this.customer = customer;
        this.customerOrders = orders.filter((o) => o.customerId === customerId);
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  statusTone(status: string) {
    return getOrderStatusTone(status);
  }
}
