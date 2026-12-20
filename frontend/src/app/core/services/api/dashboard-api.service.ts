import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AppConfigService } from '../../config/app-config.service';
import { DashboardSummary, OrderStatusSummaryItem } from '../../models/dashboard.model';
import { SalesOrderDto, mapOrderFromDto } from '../../models/order.model';
import { ProductDto, mapProductFromDto } from '../../models/product.model';

interface DashboardSummaryDto {
  totalProducts?: number;
  activeProducts?: number;
  totalCategories?: number;
  activeCategories?: number;
  totalCustomers?: number;
  totalOrders?: number;
  totalSalesAmount?: number;
  lowStockCount?: number;
  orderStatusSummary?: OrderStatusSummaryItem[];
  recentOrders?: SalesOrderDto[];
  lowStockProducts?: ProductDto[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardApiService {
  constructor(
    private readonly http: HttpClient,
    private readonly config: AppConfigService
  ) {}

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummaryDto>(`${this.config.apiBaseUrl}/dashboard`).pipe(
      map((dto) => ({
        totalProducts: Number(dto.totalProducts ?? 0),
        activeProducts: Number(dto.activeProducts ?? 0),
        totalCategories: Number(dto.totalCategories ?? 0),
        activeCategories: Number(dto.activeCategories ?? 0),
        totalCustomers: Number(dto.totalCustomers ?? 0),
        totalOrders: Number(dto.totalOrders ?? 0),
        totalSalesAmount: Number(dto.totalSalesAmount ?? 0),
        lowStockCount: Number(dto.lowStockCount ?? 0),
        orderStatusSummary: dto.orderStatusSummary ?? [],
        recentOrders: (dto.recentOrders ?? []).map(mapOrderFromDto),
        lowStockProducts: (dto.lowStockProducts ?? []).map(mapProductFromDto)
      }))
    );
  }
}
