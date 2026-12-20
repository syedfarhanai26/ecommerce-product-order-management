package com.ecommerce.dto;

import com.ecommerce.enumeration.OrderStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateOrderStatusRequest(
        @NotNull(message = "Target order status is required")
        OrderStatus status,

        @Size(max = 500, message = "Remarks must not exceed 500 characters")
        String remarks
) {
}
