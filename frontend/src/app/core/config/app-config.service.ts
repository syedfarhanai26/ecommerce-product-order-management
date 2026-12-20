import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AppConfigService {
  readonly apiBaseUrl: string = environment.apiBaseUrl;
  readonly lowStockThreshold: number = environment.lowStockThreshold;

  private readonly mockModeSubject = new BehaviorSubject<boolean>(environment.useMockData);
  readonly useMockData$ = this.mockModeSubject.asObservable();

  private readonly taxRateSubject = new BehaviorSubject<number>(environment.defaultTaxRate);
  readonly taxRate$ = this.taxRateSubject.asObservable();

  get isMockMode(): boolean {
    return this.mockModeSubject.value;
  }

  get taxRate(): number {
    return this.taxRateSubject.value;
  }

  setMockMode(enabled: boolean): void {
    this.mockModeSubject.next(enabled);
  }

  toggleMockMode(): void {
    this.mockModeSubject.next(!this.mockModeSubject.value);
  }
}
