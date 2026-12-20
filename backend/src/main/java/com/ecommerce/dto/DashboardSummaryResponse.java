package com.ecommerce.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardSummaryResponse(
        long totalProducts,
        long activeProducts,
        long totalCategories,
        long activeCategories,
        long totalCustomers,
        long totalOrders,
        BigDecimal totalSalesAmount,
        long lowStockCount,
        List<OrderStatusSummaryItemResponse> orderStatusSummary,
        List<SalesOrderResponse> recentOrders,
        List<ProductResponse> lowStockProducts
) {
}
