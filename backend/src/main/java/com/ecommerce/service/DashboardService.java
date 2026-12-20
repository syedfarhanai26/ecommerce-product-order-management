package com.ecommerce.service;

import com.ecommerce.config.AppProperties;
import com.ecommerce.dto.DashboardSummaryResponse;
import com.ecommerce.dto.OrderStatusSummaryItemResponse;
import com.ecommerce.dto.ProductResponse;
import com.ecommerce.dto.SalesOrderResponse;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.SalesOrder;
import com.ecommerce.enumeration.OrderStatus;
import com.ecommerce.mapper.EntityMapper;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.CustomerRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.SalesOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private static final int PREVIEW_LIMIT = 5;

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final CustomerRepository customerRepository;
    private final SalesOrderRepository salesOrderRepository;
    private final OrderService orderService;
    private final AppProperties appProperties;
    private final EntityMapper mapper;

    public DashboardService(ProductRepository productRepository,
                            CategoryRepository categoryRepository,
                            CustomerRepository customerRepository,
                            SalesOrderRepository salesOrderRepository,
                            OrderService orderService,
                            AppProperties appProperties,
                            EntityMapper mapper) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.customerRepository = customerRepository;
        this.salesOrderRepository = salesOrderRepository;
        this.orderService = orderService;
        this.appProperties = appProperties;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboardSummary() {
        long totalProducts = productRepository.count();
        long activeProducts = productRepository.countByActiveTrue();
        long totalCategories = categoryRepository.count();
        long activeCategories = categoryRepository.countByActiveTrue();
        long totalCustomers = customerRepository.count();

        List<SalesOrder> allOrders = salesOrderRepository.findAllByOrderDateDesc();
        Map<OrderStatus, Long> statusCounts = new EnumMap<>(OrderStatus.class);
        for (OrderStatus status : OrderStatus.values()) {
            statusCounts.put(status, 0L);
        }

        BigDecimal totalSales = BigDecimal.ZERO;
        for (SalesOrder order : allOrders) {
            statusCounts.merge(order.getStatus(), 1L, Long::sum);
            if (order.getStatus() != OrderStatus.CANCELLED && order.getGrandTotal() != null) {
                totalSales = totalSales.add(order.getGrandTotal());
            }
        }

        List<OrderStatusSummaryItemResponse> orderStatusSummary = Arrays.stream(OrderStatus.values())
                .map(status -> new OrderStatusSummaryItemResponse(status, statusCounts.getOrDefault(status, 0L)))
                .toList();

        List<SalesOrder> recentOrderEntities = allOrders.stream().limit(PREVIEW_LIMIT).toList();
        List<SalesOrderResponse> recentOrders = orderService.mapOrdersBatch(recentOrderEntities);

        List<Product> lowStockEntities = productRepository.findLowStockActiveProducts(appProperties.getLowStockThreshold());
        List<ProductResponse> lowStockProducts = lowStockEntities.stream()
                .limit(PREVIEW_LIMIT)
                .map(mapper::toProductResponse)
                .toList();

        return new DashboardSummaryResponse(
                totalProducts,
                activeProducts,
                totalCategories,
                activeCategories,
                totalCustomers,
                allOrders.size(),
                totalSales.setScale(2, RoundingMode.HALF_UP),
                lowStockEntities.size(),
                orderStatusSummary,
                recentOrders,
                lowStockProducts
        );
    }
}
