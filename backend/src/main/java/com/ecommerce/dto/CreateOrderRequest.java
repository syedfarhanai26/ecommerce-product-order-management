package com.ecommerce.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CreateOrderRequest(
        @NotNull(message = "Customer ID is required")
        Long customerId,

        @NotEmpty(message = "An order must contain at least one item")
        List<@Valid OrderItemRequest> items,

        @Size(max = 500, message = "Notes must not exceed 500 characters")
        String notes
) {
}
