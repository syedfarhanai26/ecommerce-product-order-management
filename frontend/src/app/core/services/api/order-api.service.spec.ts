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

  it('should support adding and updating pending order items', () => {
    service.addOrderItem(101, { productId: 12, quantity: 3 }).subscribe((order) => {
      expect(order.grandTotal).toBe(1600);
    });

    const addReq = httpMock.expectOne(`${config.apiBaseUrl}/orders/101/items`);
    expect(addReq.request.method).toBe('POST');
    expect(addReq.request.body).toEqual({ productId: 12, quantity: 3 });
    addReq.flush({ orderId: 101, customerId: 5, status: 'PENDING', subtotal: 1600, taxAmount: 0, grandTotal: 1600 });

    service.updateOrderItemQuantity(101, 201, 4).subscribe((order) => {
      expect(order.subtotal).toBe(2000);
    });

    const patchReq = httpMock.expectOne(`${config.apiBaseUrl}/orders/101/items/201`);
    expect(patchReq.request.method).toBe('PATCH');
    expect(patchReq.request.body).toEqual({ quantity: 4 });
    patchReq.flush({ orderId: 101, customerId: 5, status: 'PENDING', subtotal: 2000, taxAmount: 0, grandTotal: 2000 });
  });
});
