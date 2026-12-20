import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: true,
  apiBaseUrl: 'http://localhost:8080/api',
  useMockData: false,
  // Configurable tax rate for frontend order preview only.
  // Backend remains the authoritative source of tax and grand-total calculations.
  defaultTaxRate: 0,
  lowStockThreshold: 10
};
