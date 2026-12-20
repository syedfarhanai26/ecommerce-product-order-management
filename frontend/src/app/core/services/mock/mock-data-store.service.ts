import { Injectable } from '@angular/core';
import { Category } from '../../models/category.model';
import { Customer } from '../../models/customer.model';
import { SalesOrder } from '../../models/order.model';
import { Product } from '../../models/product.model';

/**
 * In-memory demo store used ONLY when Development Demo Mode is enabled.
 * Records stored here are temporary browser-session data and are NEVER persisted to MySQL.
 */
@Injectable({
  providedIn: 'root'
})
export class MockDataStoreService {
  categories: Category[] = [
    {
      categoryId: 1,
      categoryName: 'Computer Peripherals',
      description: 'Keyboards, mice, webcams, and desktop input hardware',
      active: true
    },
    {
      categoryId: 2,
      categoryName: 'Office Networking',
      description: 'Routers, gigabit switches, access points, and ethernet cabling',
      active: true
    },
    {
      categoryId: 3,
      categoryName: 'Storage & Media',
      description: 'NVMe drives, external SSDs, and flash storage units',
      active: true
    },
    {
      categoryId: 4,
      categoryName: 'Legacy Accessories',
      description: 'Discontinued adapters and VGA cables kept for order history',
      active: false
    }
  ];

  products: Product[] = [
    {
      productId: 101,
      productName: 'LogiPro Mechanical Keyboard',
      sku: 'PER-KB-101',
      categoryId: 1,
      categoryName: 'Computer Peripherals',
      unitPrice: 3499,
      stockQuantity: 28,
      active: true
    },
    {
      productId: 102,
      productName: 'Precision Wireless Mouse',
      sku: 'PER-MS-102',
      categoryId: 1,
      categoryName: 'Computer Peripherals',
      unitPrice: 1299,
      stockQuantity: 7,
      active: true
    },
    {
      productId: 103,
      productName: '8-Port Managed Gigabit Switch',
      sku: 'NET-SW-201',
      categoryId: 2,
      categoryName: 'Office Networking',
      unitPrice: 5499,
      stockQuantity: 14,
      active: true
    },
    {
      productId: 104,
      productName: 'Portable 1TB USB-C SSD',
      sku: 'STR-SD-301',
      categoryId: 3,
      categoryName: 'Storage & Media',
      unitPrice: 7250,
      stockQuantity: 5,
      active: true
    },
    {
      productId: 105,
      productName: 'VGA to HDMI Legacy Converter',
      sku: 'LEG-AD-401',
      categoryId: 4,
      categoryName: 'Legacy Accessories',
      unitPrice: 650,
      stockQuantity: 0,
      active: false
    }
  ];

  customers: Customer[] = [
    {
      customerId: 1,
      customerName: 'Asha Retail Electronics',
      email: 'procurement@asharetail.example',
      phone: '+91-98450-11223',
      address: '14 Residency Road, Bengaluru, Karnataka 560025'
    },
    {
      customerId: 2,
      customerName: 'Kiran Office Solutions',
      email: 'orders@kiranoffice.example',
      phone: '+91-99001-44556',
      address: '88 Indiranagar 100ft Road, Bengaluru, Karnataka 560038'
    },
    {
      customerId: 3,
      customerName: 'Mehta Campus Store',
      email: 'accounts@mehtacampus.example',
      phone: '+91-97312-77889',
      address: '210 Bull Temple Road, Basavanagudi, Bengaluru 560019'
    }
  ];

  orders: SalesOrder[] = [
    {
      orderId: 1001,
      customerId: 1,
      customerName: 'Asha Retail Electronics',
      customerEmail: 'procurement@asharetail.example',
      orderDate: '2026-12-18T10:15:00.000Z',
      status: 'CONFIRMED',
      subtotal: 9596,
      taxAmount: 0,
      grandTotal: 9596,
      items: [
        {
          orderItemId: 5001,
          orderId: 1001,
          productId: 101,
          productName: 'LogiPro Mechanical Keyboard',
          sku: 'PER-KB-101',
          quantity: 2,
          unitPrice: 3499,
          lineTotal: 6998
        },
        {
          orderItemId: 5002,
          orderId: 1001,
          productId: 102,
          productName: 'Precision Wireless Mouse',
          sku: 'PER-MS-102',
          quantity: 2,
          unitPrice: 1299,
          lineTotal: 2598
        }
      ],
      statusHistory: [
        {
          historyId: 7001,
          orderId: 1001,
          previousStatus: null,
          status: 'PENDING',
          changedAt: '2026-12-18T10:15:00.000Z',
          remarks: 'Demo order created'
        },
        {
          historyId: 7002,
          orderId: 1001,
          previousStatus: 'PENDING',
          status: 'CONFIRMED',
          changedAt: '2026-12-18T11:00:00.000Z',
          remarks: 'Stock verified in demo mode'
        }
      ]
    },
    {
      orderId: 1002,
      customerId: 2,
      customerName: 'Kiran Office Solutions',
      customerEmail: 'orders@kiranoffice.example',
      orderDate: '2026-12-19T14:30:00.000Z',
      status: 'PENDING',
      subtotal: 5499,
      taxAmount: 0,
      grandTotal: 5499,
      items: [
        {
          orderItemId: 5003,
          orderId: 1002,
          productId: 103,
          productName: '8-Port Managed Gigabit Switch',
          sku: 'NET-SW-201',
          quantity: 1,
          unitPrice: 5499,
          lineTotal: 5499
        }
      ],
      statusHistory: [
        {
          historyId: 7003,
          orderId: 1002,
          previousStatus: null,
          status: 'PENDING',
          changedAt: '2026-12-19T14:30:00.000Z',
          remarks: 'Awaiting fulfilment confirmation'
        }
      ]
    }
  ];

  nextCategoryId = 5;
  nextProductId = 106;
  nextCustomerId = 4;
  nextOrderId = 1003;
  nextOrderItemId = 5004;
  nextHistoryId = 7004;
}
