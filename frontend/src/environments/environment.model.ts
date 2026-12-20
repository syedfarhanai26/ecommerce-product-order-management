export interface AppEnvironment {
  production: boolean;
  apiBaseUrl: string;
  useMockData: boolean;
  defaultTaxRate: number;
  lowStockThreshold: number;
}
