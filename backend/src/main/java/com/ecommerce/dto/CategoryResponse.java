package com.ecommerce.dto;

public record CategoryResponse(
        Long categoryId,
        String categoryName,
        String description,
        boolean active,
        long productCount
) {
}
