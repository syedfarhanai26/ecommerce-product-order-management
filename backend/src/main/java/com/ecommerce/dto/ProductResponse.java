package com.ecommerce.dto;

import java.math.BigDecimal;

public record ProductResponse(
        Long productId,
        String productName,
        String sku,
        Long categoryId,
        String categoryName,
        BigDecimal unitPrice,
        Integer stockQuantity,
        boolean active
) {
}
