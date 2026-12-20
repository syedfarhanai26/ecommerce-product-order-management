package com.ecommerce.dto;

import com.ecommerce.enumeration.OrderStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record SalesOrderResponse(
        Long orderId,
        Long customerId,
        String customerName,
        String customerEmail,
        Instant orderDate,
        OrderStatus status,
        String notes,
        BigDecimal subtotal,
        BigDecimal taxAmount,
        BigDecimal grandTotal,
        List<OrderItemResponse> items,
        List<OrderStatusHistoryResponse> statusHistory
) {
}
