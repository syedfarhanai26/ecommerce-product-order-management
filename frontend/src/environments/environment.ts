import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: true,
  apiBaseUrl: 'https://backend-production-c4775b05.up.railway.app/api',
  useMockData: false,
  // Configurable tax rate for frontend order preview only.
  // Backend remains the authoritative source of tax and grand-total calculations.
  defaultTaxRate: 0,
  lowStockThreshold: 10
};
