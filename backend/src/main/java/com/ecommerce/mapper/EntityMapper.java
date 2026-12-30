package com.ecommerce.mapper;

import com.ecommerce.dto.CategoryResponse;
import com.ecommerce.dto.CustomerResponse;
import com.ecommerce.dto.OrderItemResponse;
import com.ecommerce.dto.OrderStatusHistoryResponse;
import com.ecommerce.dto.ProductResponse;
import com.ecommerce.dto.SalesOrderResponse;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Customer;
import com.ecommerce.entity.OrderItem;
import com.ecommerce.entity.OrderStatusHistory;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.SalesOrder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Component
public class EntityMapper {

    public CategoryResponse toCategoryResponse(Category category, long productCount) {
        return new CategoryResponse(
                category.getCategoryId(),
                category.getCategoryName(),
                category.getDescription() == null ? "" : category.getDescription(),
                category.isActive(),
                productCount
        );
    }

    public ProductResponse toProductResponse(Product product) {
        return new ProductResponse(
                product.getProductId(),
                product.getProductName(),
                product.getSku(),
                product.getCategory().getCategoryId(),
                product.getCategory().getCategoryName(),
                scaleMoney(product.getUnitPrice()),
                product.getStockQuantity(),
                product.isActive()
        );
    }

    public CustomerResponse toCustomerResponse(Customer customer) {
        return new CustomerResponse(
                customer.getCustomerId(),
                customer.getCustomerName(),
                customer.getEmail(),
                customer.getPhone(),
                customer.getAddress()
        );
    }

    public OrderItemResponse toOrderItemResponse(OrderItem item) {
        return new OrderItemResponse(
                item.getOrderItemId(),
                item.getOrder().getOrderId(),
                item.getProduct().getProductId(),
                item.getProduct().getProductName(),
                item.getProduct().getSku(),
                item.getQuantity(),
                scaleMoney(item.getUnitPrice()),
                scaleMoney(item.getLineTotal())
        );
    }

    public OrderStatusHistoryResponse toOrderStatusHistoryResponse(OrderStatusHistory entry) {
        return new OrderStatusHistoryResponse(
                entry.getHistoryId(),
                entry.getOrder().getOrderId(),
                entry.getPreviousStatus(),
                entry.getStatus(),
                entry.getChangedAt(),
                entry.getRemarks()
        );
    }

    public SalesOrderResponse toSalesOrderResponse(SalesOrder order,
                                                   List<OrderItem> items,
                                                   List<OrderStatusHistory> history) {
        List<OrderItemResponse> itemResponses = items.stream()
                .map(this::toOrderItemResponse)
                .toList();
        List<OrderStatusHistoryResponse> historyResponses = history.stream()
                .map(this::toOrderStatusHistoryResponse)
                .toList();

        return new SalesOrderResponse(
                order.getOrderId(),
                order.getCustomer().getCustomerId(),
                order.getCustomer().getCustomerName(),
                order.getCustomer().getEmail(),
                order.getOrderDate(),
                order.getStatus(),
                order.getNotes(),
                scaleMoney(order.getSubtotal()),
                scaleMoney(order.getTaxAmount()),
                scaleMoney(order.getGrandTotal()),
                itemResponses,
                historyResponses
        );
    }

    private BigDecimal scaleMoney(BigDecimal value) {
        if (value == null) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return value.setScale(2, RoundingMode.HALF_UP);
    }
}
