import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AppConfigService } from '../../core/config/app-config.service';
import { Customer } from '../../core/models/customer.model';
import { CustomerService } from '../../core/services/customer.service';

@Component({
  selector: 'app-customer-list-page',
  templateUrl: './customer-list-page.component.html'
})
export class CustomerListPageComponent implements OnInit, OnDestroy {
  customers: Customer[] = [];
  searchTerm = '';
  loading = false;
  errorMessage = '';

  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly customerService: CustomerService,
    private readonly config: AppConfigService
  ) {}

  ngOnInit(): void {
    this.config.useMockData$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.loadCustomers();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCustomers(): void {
    this.loading = true;
    this.errorMessage = '';
    this.customerService.getAll().subscribe({
      next: (items) => {
        this.customers = items;
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  get filteredCustomers(): Customer[] {
    const query = this.searchTerm.trim().toLowerCase();
    if (!query) {
      return this.customers;
    }
    return this.customers.filter(
      (c) =>
        c.customerName.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query) ||
        c.address.toLowerCase().includes(query)
    );
  }
}
