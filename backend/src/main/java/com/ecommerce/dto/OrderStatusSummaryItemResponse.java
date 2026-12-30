package com.ecommerce.dto;

import com.ecommerce.enumeration.OrderStatus;

public record OrderStatusSummaryItemResponse(
        OrderStatus status,
        long count
) {
}
