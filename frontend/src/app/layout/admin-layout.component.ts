import { Component } from '@angular/core';
import { AppConfigService } from '../core/config/app-config.service';

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html'
})
export class AdminLayoutComponent {
  sidebarOpen = false;
  readonly isProduction = this.config.isProduction;
  readonly useMockData$ = this.config.useMockData$;
  readonly apiBaseUrl = this.config.apiBaseUrl;

  constructor(private readonly config: AppConfigService) {}

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  toggleDataSourceMode(): void {
    this.config.toggleMockMode();
  }
}
