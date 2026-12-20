import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api',
  // Set to true while Qureshi's Spring Boot backend is not running locally.
  // UI displays an explicit Development Demo Mode indicator whenever active.
  useMockData: true,
  defaultTaxRate: 0,
  lowStockThreshold: 10
};
