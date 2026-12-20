import { TestBed } from '@angular/core/testing';
import { AppConfigService } from '../../config/app-config.service';
import { MockDataStoreService } from './mock-data-store.service';
import { MockOrderService } from './mock-order.service';

describe('MockOrderService', () => {
  let service: MockOrderService;
  let store: MockDataStoreService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MockOrderService, MockDataStoreService, AppConfigService]
    });
    service = TestBed.inject(MockOrderService);
    store = TestBed.inject(MockDataStoreService);
  });

  it('should create an order, deduct demo stock, and restore stock when cancelled', (done) => {
    const productBefore = store.products.find((p) => p.productId === 101)!;
    const startingStock = productBefore.stockQuantity;

    service
      .create({
        customerId: 1,
        items: [{ productId: 101, quantity: 2 }],
        notes: 'Unit test order'
      })
      .subscribe({
        next: (created) => {
          expect(created.status).toBe('PENDING');
          expect(created.items.length).toBe(1);
          expect(created.subtotal).toBe(productBefore.unitPrice * 2);
          expect(store.products.find((p) => p.productId === 101)!.stockQuantity).toBe(
            startingStock - 2
          );

          service.updateStatus(created.orderId, { status: 'CANCELLED' }).subscribe({
            next: (cancelled) => {
              expect(cancelled.status).toBe('CANCELLED');
              expect(cancelled.statusHistory.length).toBe(2);
              expect(store.products.find((p) => p.productId === 101)!.stockQuantity).toBe(
                startingStock
              );
              done();
            }
          });
        }
      });
  });

  it('should reject orders exceeding available demo stock', (done) => {
    service
      .create({
        customerId: 1,
        items: [{ productId: 102, quantity: 9999 }]
      })
      .subscribe({
        next: () => fail('Expected insufficient stock error'),
        error: (err: Error) => {
          expect(err.message).toContain('Insufficient stock');
          done();
        }
      });
  });
});
