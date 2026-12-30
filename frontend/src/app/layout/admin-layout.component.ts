import { Component } from '@angular/core';
import { AppConfigService } from '../core/config/app-config.service';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html'
})
export class AdminLayoutComponent {
  sidebarOpen = false;
  readonly isProduction = this.config.isProduction;
  readonly useMockData$ = this.config.useMockData$;
  readonly apiBaseUrl = this.config.apiBaseUrl;
  readonly currentUser$ = this.authService.currentUser$;

  constructor(
    private readonly config: AppConfigService,
    private readonly authService: AuthService
  ) {}

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  toggleDataSourceMode(): void {
    this.config.toggleMockMode();
  }

  logout(): void {
    this.closeSidebar();
    this.authService.logout();
  }
}
