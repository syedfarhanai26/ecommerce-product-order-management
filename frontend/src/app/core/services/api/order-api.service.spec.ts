import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppConfigService } from '../../config/app-config.service';
import { OrderApiService } from './order-api.service';

describe('OrderApiService', () => {
  let service: OrderApiService;
  let httpMock: HttpTestingController;
  let config: AppConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [OrderApiService, AppConfigService]
    });
    service = TestBed.inject(OrderApiService);
    httpMock = TestBed.inject(HttpTestingController);
    config = TestBed.inject(AppConfigService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should send POST /api/orders when creating an order and map response items/history', () => {
    const request = {
      customerId: 5,
      items: [{ productId: 10, quantity: 2 }]
    };

    service.create(request).subscribe((order) => {
      expect(order.orderId).toBe(101);
      expect(order.items.length).toBe(1);
      expect(order.items[0].sku).toBe('WM-1001');
      expect(order.statusHistory.length).toBe(1);
    });

    const req = httpMock.expectOne(`${config.apiBaseUrl}/orders`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush({
      orderId: 101,
      customerId: 5,
      status: 'PENDING',
      subtotal: 1000,
      taxAmount: 0,
      grandTotal: 1000,
      items: [{ orderItemId: 1, productId: 10, SKU: 'WM-1001', quantity: 2, unitPrice: 500, lineTotal: 1000 }],
      statusHistory: [{ historyId: 1, status: 'PENDING', changedAt: '2026-12-20T09:00:00Z' }]
    });
  });

  it('should send PATCH /api/orders/{id}/status when updating order status', () => {
    service.updateStatus(101, { status: 'CONFIRMED', remarks: 'Verified' }).subscribe((order) => {
      expect(order.status).toBe('CONFIRMED');
    });

    const req = httpMock.expectOne(`${config.apiBaseUrl}/orders/101/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'CONFIRMED', remarks: 'Verified' });
    req.flush({ orderId: 101, customerId: 5, status: 'CONFIRMED', subtotal: 1000, taxAmount: 0, grandTotal: 1000 });
  });
});
