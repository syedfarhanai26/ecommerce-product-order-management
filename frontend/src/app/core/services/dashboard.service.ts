import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfigService } from '../config/app-config.service';
import { DashboardSummary } from '../models/dashboard.model';
import { DashboardApiService } from './api/dashboard-api.service';
import { MockDashboardService } from './mock/mock-dashboard.service';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  constructor(
    private readonly config: AppConfigService,
    private readonly api: DashboardApiService,
    private readonly mock: MockDashboardService
  ) {}

  getSummary(): Observable<DashboardSummary> {
    return this.config.isMockMode ? this.mock.getSummary() : this.api.getSummary();
  }
}
