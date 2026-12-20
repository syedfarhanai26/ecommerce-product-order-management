package com.ecommerce.dto;

public record CustomerResponse(
        Long customerId,
        String customerName,
        String email,
        String phone,
        String address
) {
}
