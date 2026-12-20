import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppConfigService } from '../../config/app-config.service';
import { ProductApiService } from './product-api.service';

describe('ProductApiService', () => {
  let service: ProductApiService;
  let httpMock: HttpTestingController;
  let config: AppConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductApiService, AppConfigService]
    });
    service = TestBed.inject(ProductApiService);
    httpMock = TestBed.inject(HttpTestingController);
    config = TestBed.inject(AppConfigService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch products and map uppercase SKU DTO field cleanly', () => {
    service.getAll().subscribe((products) => {
      expect(products.length).toBe(1);
      expect(products[0].sku).toBe('KB-100');
      expect(products[0].categoryId).toBe(2);
    });

    const req = httpMock.expectOne(`${config.apiBaseUrl}/products`);
    expect(req.request.method).toBe('GET');
    req.flush([
      {
        productId: 10,
        productName: 'Mechanical Keyboard',
        SKU: 'KB-100',
        categoryId: 2,
        unitPrice: 2500,
        stockQuantity: 12,
        active: true
      }
    ]);
  });

  it('should send POST request when creating a product', () => {
    const payload = {
      productName: 'USB-C Hub',
      sku: 'HUB-01',
      categoryId: 1,
      unitPrice: 1500,
      stockQuantity: 20,
      active: true
    };

    service.create(payload).subscribe((created) => {
      expect(created.productId).toBe(55);
      expect(created.sku).toBe('HUB-01');
    });

    const req = httpMock.expectOne(`${config.apiBaseUrl}/products`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...payload, productId: 55 });
  });
});
