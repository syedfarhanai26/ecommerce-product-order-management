export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItem {
  orderItemId: number;
  orderId: number;
  productId: number;
  productName?: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderStatusHistoryEntry {
  historyId: number;
  orderId: number;
  previousStatus: OrderStatus | null;
  status: OrderStatus;
  changedAt: string;
  remarks?: string;
}

export interface SalesOrder {
  orderId: number;
  customerId: number;
  customerName?: string;
  customerEmail?: string;
  orderDate: string;
  status: OrderStatus;
  notes?: string;
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
  items: OrderItem[];
  statusHistory: OrderStatusHistoryEntry[];
}

export interface CreateOrderItemRequest {
  productId: number;
  quantity: number;
}

export interface CreateOrderRequest {
  customerId: number;
  items: CreateOrderItemRequest[];
  notes?: string;
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
  remarks?: string;
}

export interface OrderItemDto {
  orderItemId?: number;
  id?: number;
  orderId?: number;
  productId?: number;
  productName?: string;
  sku?: string;
  SKU?: string;
  product?: {
    productId?: number;
    productName?: string;
    sku?: string;
    SKU?: string;
  };
  quantity?: number;
  unitPrice?: number;
  lineTotal?: number;
}

export interface OrderStatusHistoryDto {
  historyId?: number;
  id?: number;
  orderId?: number;
  previousStatus?: OrderStatus | null;
  status?: OrderStatus;
  changedAt?: string;
  remarks?: string;
}

export interface SalesOrderDto {
  orderId?: number;
  id?: number;
  customerId?: number;
  customerName?: string;
  customerEmail?: string;
  customer?: {
    customerId?: number;
    customerName?: string;
    email?: string;
  };
  orderDate?: string;
  status?: OrderStatus;
  notes?: string | null;
  subtotal?: number;
  taxAmount?: number;
  grandTotal?: number;
  items?: OrderItemDto[];
  orderItems?: OrderItemDto[];
  statusHistory?: OrderStatusHistoryDto[];
}

export function mapOrderFromDto(dto: SalesOrderDto): SalesOrder {
  const orderId = dto.orderId ?? dto.id ?? 0;
  const rawItems = dto.items ?? dto.orderItems ?? [];
  const rawHistory = dto.statusHistory ?? [];

  return {
    orderId,
    customerId: dto.customerId ?? dto.customer?.customerId ?? 0,
    customerName: dto.customerName ?? dto.customer?.customerName,
    customerEmail: dto.customerEmail ?? dto.customer?.email,
    orderDate: dto.orderDate ?? new Date().toISOString(),
    status: dto.status ?? 'PENDING',
    notes: dto.notes ?? undefined,
    subtotal: Number(dto.subtotal ?? 0),
    taxAmount: Number(dto.taxAmount ?? 0),
    grandTotal: Number(dto.grandTotal ?? 0),
    items: rawItems.map((item) => ({
      orderItemId: item.orderItemId ?? item.id ?? 0,
      orderId: item.orderId ?? orderId,
      productId: item.productId ?? item.product?.productId ?? 0,
      productName: item.productName ?? item.product?.productName,
      sku: item.sku ?? item.SKU ?? item.product?.sku ?? item.product?.SKU,
      quantity: Number(item.quantity ?? 0),
      unitPrice: Number(item.unitPrice ?? 0),
      lineTotal: Number(item.lineTotal ?? 0)
    })),
    statusHistory: rawHistory.map((entry) => ({
      historyId: entry.historyId ?? entry.id ?? 0,
      orderId: entry.orderId ?? orderId,
      previousStatus: entry.previousStatus ?? null,
      status: entry.status ?? 'PENDING',
      changedAt: entry.changedAt ?? '',
      remarks: entry.remarks
    }))
  };
}

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: []
};
