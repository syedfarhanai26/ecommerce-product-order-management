package com.ecommerce.service;

import com.ecommerce.dto.CategoryRequest;
import com.ecommerce.dto.CategoryResponse;
import com.ecommerce.dto.CreateOrderRequest;
import com.ecommerce.dto.CustomerRequest;
import com.ecommerce.dto.CustomerResponse;
import com.ecommerce.dto.OrderItemRequest;
import com.ecommerce.dto.ProductRequest;
import com.ecommerce.dto.ProductResponse;
import com.ecommerce.dto.SalesOrderResponse;
import com.ecommerce.dto.UpdateOrderItemQuantityRequest;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.CustomerRepository;
import com.ecommerce.repository.OrderItemRepository;
import com.ecommerce.repository.OrderStatusHistoryRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.SalesOrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = "app.tax-rate=0.18")
class OrderTaxCalculationTest {

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private ProductService productService;

    @Autowired
    private CustomerService customerService;

    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderStatusHistoryRepository historyRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private SalesOrderRepository salesOrderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @BeforeEach
    void cleanDatabase() {
        historyRepository.deleteAll();
        orderItemRepository.deleteAll();
        salesOrderRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        customerRepository.deleteAll();
    }

    @Test
    void configuredTaxRateComputesAndRecalculatesTaxAndGrandTotal() {
        CategoryResponse category = categoryService.createCategory(
                new CategoryRequest("Office", "Office supplies", true)
        );
        ProductResponse chair = productService.createProduct(
                new ProductRequest("Desk Chair", "dc-100", category.categoryId(),
                        new BigDecimal("199.99"), 10, true)
        );
        CustomerResponse customer = customerService.createCustomer(
                new CustomerRequest("Kiran Traders", "kiran@example.com", "+91-9988776655", "10 Residency Rd")
        );

        SalesOrderResponse order = orderService.createOrder(new CreateOrderRequest(
                customer.customerId(),
                List.of(new OrderItemRequest(chair.productId(), 2)),
                "Tax check"
        ));

        // 2 * 199.99 = 399.98; tax = 399.98 * 0.18 = 71.9964 -> 72.00 (HALF_UP); grandTotal = 471.98
        assertThat(order.subtotal()).isEqualByComparingTo("399.98");
        assertThat(order.taxAmount()).isEqualByComparingTo("72.00");
        assertThat(order.grandTotal()).isEqualByComparingTo("471.98");

        Long itemId = order.items().get(0).orderItemId();
        SalesOrderResponse updated = orderService.updateOrderItemQuantity(
                order.orderId(), itemId, new UpdateOrderItemQuantityRequest(3)
        );

        // 3 * 199.99 = 599.97; tax = 599.97 * 0.18 = 107.9946 -> 107.99 (HALF_UP); grandTotal = 707.96
        assertThat(updated.subtotal()).isEqualByComparingTo("599.97");
        assertThat(updated.taxAmount()).isEqualByComparingTo("107.99");
        assertThat(updated.grandTotal()).isEqualByComparingTo("707.96");
    }
}
