package com.ecommerce.dto;

import com.ecommerce.enumeration.OrderStatus;

import java.time.Instant;

public record OrderStatusHistoryResponse(
        Long historyId,
        Long orderId,
        OrderStatus previousStatus,
        OrderStatus status,
        Instant changedAt,
        String remarks
) {
}
