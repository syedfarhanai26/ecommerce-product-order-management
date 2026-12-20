package com.ecommerce.service;

import com.ecommerce.dto.CategoryRequest;
import com.ecommerce.dto.CategoryResponse;
import com.ecommerce.dto.CreateOrderRequest;
import com.ecommerce.dto.CustomerRequest;
import com.ecommerce.dto.CustomerResponse;
import com.ecommerce.dto.OrderItemRequest;
import com.ecommerce.dto.OrderStatusHistoryResponse;
import com.ecommerce.dto.ProductRequest;
import com.ecommerce.dto.ProductResponse;
import com.ecommerce.dto.SalesOrderResponse;
import com.ecommerce.dto.UpdateOrderItemQuantityRequest;
import com.ecommerce.dto.UpdateOrderItemsRequest;
import com.ecommerce.dto.UpdateOrderStatusRequest;
import com.ecommerce.enumeration.OrderStatus;
import com.ecommerce.exception.BusinessRuleException;
import com.ecommerce.exception.InsufficientStockException;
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
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
class OrderServiceTransactionTest {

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

    private CategoryResponse electronics;
    private ProductResponse mouse;
    private ProductResponse keyboard;
    private ProductResponse monitor;
    private CustomerResponse customer;

    @BeforeEach
    void setUp() {
        historyRepository.deleteAll();
        orderItemRepository.deleteAll();
        salesOrderRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        customerRepository.deleteAll();

        electronics = categoryService.createCategory(
                new CategoryRequest("Electronics", "Computer accessories", true)
        );
        mouse = productService.createProduct(
                new ProductRequest("Wireless Mouse", "wm-1001", electronics.categoryId(),
                        new BigDecimal("25.50"), 10, true)
        );
        keyboard = productService.createProduct(
                new ProductRequest("Mechanical Keyboard", "mk-2001", electronics.categoryId(),
                        new BigDecimal("100.00"), 5, true)
        );
        monitor = productService.createProduct(
                new ProductRequest("27-inch Monitor", "mn-3001", electronics.categoryId(),
                        new BigDecimal("249.99"), 4, true)
        );
        customer = customerService.createCustomer(
                new CustomerRequest("Asha Retailers", "asha@example.com", "+91-9876543210", "42 MG Road, Bengaluru")
        );
    }

    @Test
    void createMultiProductOrderDeductsStockCalculatesTotalsAndSnapshotsPrices() {
        SalesOrderResponse order = orderService.createOrder(new CreateOrderRequest(
                customer.customerId(),
                List.of(
                        new OrderItemRequest(mouse.productId(), 2),
                        new OrderItemRequest(keyboard.productId(), 1),
                        new OrderItemRequest(mouse.productId(), 1) // duplicate product line aggregates to qty 3
                ),
                "Priority dispatch"
        ));

        assertThat(order.status()).isEqualTo(OrderStatus.PENDING);
        assertThat(order.notes()).isEqualTo("Priority dispatch");
        assertThat(order.items()).hasSize(2);
        // mouse: 3 * 25.50 = 76.50, keyboard: 1 * 100.00 = 100.00
        assertThat(order.subtotal()).isEqualByComparingTo("176.50");
        assertThat(order.taxAmount()).isEqualByComparingTo("0.00");
        assertThat(order.grandTotal()).isEqualByComparingTo("176.50");
        assertThat(order.statusHistory()).hasSize(1);
        assertThat(order.statusHistory().get(0).previousStatus()).isNull();
        assertThat(order.statusHistory().get(0).status()).isEqualTo(OrderStatus.PENDING);

        // Verify immediate stock deduction
        assertThat(productService.getProductById(mouse.productId()).stockQuantity()).isEqualTo(7);
        assertThat(productService.getProductById(keyboard.productId()).stockQuantity()).isEqualTo(4);

        // Price changes after order creation must NOT alter historical order snapshot
        productService.updateProduct(mouse.productId(), new ProductRequest(
                mouse.productName(), mouse.sku(), electronics.categoryId(),
                new BigDecimal("99.99"), 7, true
        ));
        SalesOrderResponse reloaded = orderService.getOrderById(order.orderId());
        assertThat(reloaded.subtotal()).isEqualByComparingTo("176.50");
        assertThat(reloaded.items())
                .filteredOn(i -> i.productId().equals(mouse.productId()))
                .singleElement()
                .satisfies(i -> {
                    assertThat(i.unitPrice()).isEqualByComparingTo("25.50");
                    assertThat(i.lineTotal()).isEqualByComparingTo("76.50");
                });
    }

    @Test
    void insufficientStockOnSecondProductRollsBackEntireOrderTransaction() {
        CreateOrderRequest request = new CreateOrderRequest(
                customer.customerId(),
                List.of(
                        new OrderItemRequest(mouse.productId(), 3),
                        new OrderItemRequest(keyboard.productId(), 99)
                ),
                "Should fail and rollback"
        );

        assertThatThrownBy(() -> orderService.createOrder(request))
                .isInstanceOf(InsufficientStockException.class)
                .hasMessageContaining("MK-2001")
                .hasMessageContaining("available: 5")
                .hasMessageContaining("requested: 99");

        // Complete rollback: no stock deducted, no order/items/history persisted
        assertThat(productService.getProductById(mouse.productId()).stockQuantity()).isEqualTo(10);
        assertThat(productService.getProductById(keyboard.productId()).stockQuantity()).isEqualTo(5);
        assertThat(salesOrderRepository.count()).isZero();
        assertThat(orderItemRepository.count()).isZero();
        assertThat(historyRepository.count()).isZero();
    }

    @Test
    void inactiveProductCannotBeOrderedAndRollsBackTransaction() {
        ProductResponse inactive = productService.createProduct(
                new ProductRequest("Discontinued Cable", "cb-9999", electronics.categoryId(),
                        new BigDecimal("5.00"), 20, false)
        );

        assertThatThrownBy(() -> orderService.createOrder(new CreateOrderRequest(
                customer.customerId(),
                List.of(
                        new OrderItemRequest(mouse.productId(), 2),
                        new OrderItemRequest(inactive.productId(), 1)
                ),
                null
        )))
                .isInstanceOf(BusinessRuleException.class)
                .satisfies(ex -> assertThat(((BusinessRuleException) ex).getStatus()).isEqualTo(HttpStatus.BAD_REQUEST))
                .hasMessageContaining("inactive");

        assertThat(productService.getProductById(mouse.productId()).stockQuantity()).isEqualTo(10);
        assertThat(salesOrderRepository.count()).isZero();
    }

    @Test
    void validStatusTransitionsRecordFullHistoryAndDeliveredIsTerminal() {
        SalesOrderResponse order = orderService.createOrder(new CreateOrderRequest(
                customer.customerId(),
                List.of(new OrderItemRequest(mouse.productId(), 2)),
                "Lifecycle check"
        ));

        order = orderService.updateOrderStatus(order.orderId(),
                new UpdateOrderStatusRequest(OrderStatus.CONFIRMED, "Stock confirmed"));
        assertThat(order.status()).isEqualTo(OrderStatus.CONFIRMED);

        order = orderService.updateOrderStatus(order.orderId(),
                new UpdateOrderStatusRequest(OrderStatus.PROCESSING, "Packed"));
        assertThat(order.status()).isEqualTo(OrderStatus.PROCESSING);

        order = orderService.updateOrderStatus(order.orderId(),
                new UpdateOrderStatusRequest(OrderStatus.SHIPPED, "Dispatched"));
        assertThat(order.status()).isEqualTo(OrderStatus.SHIPPED);

        // SHIPPED cannot be cancelled
        Long orderId = order.orderId();
        assertThatThrownBy(() -> orderService.updateOrderStatus(orderId,
                new UpdateOrderStatusRequest(OrderStatus.CANCELLED, "Too late")))
                .isInstanceOf(BusinessRuleException.class)
                .satisfies(ex -> assertThat(((BusinessRuleException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));

        order = orderService.updateOrderStatus(orderId,
                new UpdateOrderStatusRequest(OrderStatus.DELIVERED, "Signed by buyer"));
        assertThat(order.status()).isEqualTo(OrderStatus.DELIVERED);

        // DELIVERED cannot transition to any status
        for (OrderStatus next : OrderStatus.values()) {
            assertThatThrownBy(() -> orderService.updateOrderStatus(orderId,
                    new UpdateOrderStatusRequest(next, "Invalid")))
                    .isInstanceOf(BusinessRuleException.class)
                    .satisfies(ex -> assertThat(((BusinessRuleException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));
        }

        List<OrderStatusHistoryResponse> history = orderService.getOrderHistory(orderId);
        assertThat(history).extracting(OrderStatusHistoryResponse::status)
                .containsExactly(
                        OrderStatus.PENDING,
                        OrderStatus.CONFIRMED,
                        OrderStatus.PROCESSING,
                        OrderStatus.SHIPPED,
                        OrderStatus.DELIVERED
                );
        assertThat(history.get(1).previousStatus()).isEqualTo(OrderStatus.PENDING);
        assertThat(history.get(4).previousStatus()).isEqualTo(OrderStatus.SHIPPED);
    }

    @Test
    void invalidJumpTransitionDoesNotChangeStatusOrHistory() {
        SalesOrderResponse order = orderService.createOrder(new CreateOrderRequest(
                customer.customerId(),
                List.of(new OrderItemRequest(mouse.productId(), 1)),
                null
        ));

        assertThatThrownBy(() -> orderService.updateOrderStatus(order.orderId(),
                new UpdateOrderStatusRequest(OrderStatus.SHIPPED, "Skipping steps")))
                .isInstanceOf(BusinessRuleException.class)
                .satisfies(ex -> assertThat(((BusinessRuleException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));

        SalesOrderResponse unchanged = orderService.getOrderById(order.orderId());
        assertThat(unchanged.status()).isEqualTo(OrderStatus.PENDING);
        assertThat(unchanged.statusHistory()).hasSize(1);
    }

    @Test
    void cancellationRestoresStockExactlyOnceAcrossPendingConfirmedAndProcessing() {
        for (OrderStatus cancelFrom : List.of(OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PROCESSING)) {
            int stockBefore = productService.getProductById(mouse.productId()).stockQuantity();

            SalesOrderResponse order = orderService.createOrder(new CreateOrderRequest(
                    customer.customerId(),
                    List.of(new OrderItemRequest(mouse.productId(), 2)),
                    "Cancel from " + cancelFrom
            ));
            assertThat(productService.getProductById(mouse.productId()).stockQuantity()).isEqualTo(stockBefore - 2);

            if (cancelFrom == OrderStatus.CONFIRMED || cancelFrom == OrderStatus.PROCESSING) {
                orderService.updateOrderStatus(order.orderId(),
                        new UpdateOrderStatusRequest(OrderStatus.CONFIRMED, null));
            }
            if (cancelFrom == OrderStatus.PROCESSING) {
                orderService.updateOrderStatus(order.orderId(),
                        new UpdateOrderStatusRequest(OrderStatus.PROCESSING, null));
            }

            SalesOrderResponse cancelled = orderService.updateOrderStatus(order.orderId(),
                    new UpdateOrderStatusRequest(OrderStatus.CANCELLED, "Customer requested cancellation"));
            assertThat(cancelled.status()).isEqualTo(OrderStatus.CANCELLED);
            assertThat(productService.getProductById(mouse.productId()).stockQuantity()).isEqualTo(stockBefore);

            // Second cancellation via PATCH or DELETE must fail and NOT restore stock twice
            assertThatThrownBy(() -> orderService.updateOrderStatus(order.orderId(),
                    new UpdateOrderStatusRequest(OrderStatus.CANCELLED, "Duplicate cancel")))
                    .isInstanceOf(BusinessRuleException.class)
                    .satisfies(ex -> assertThat(((BusinessRuleException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));

            assertThatThrownBy(() -> orderService.cancelOrder(order.orderId()))
                    .isInstanceOf(BusinessRuleException.class)
                    .satisfies(ex -> assertThat(((BusinessRuleException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));

            assertThat(productService.getProductById(mouse.productId()).stockQuantity()).isEqualTo(stockBefore);
        }
    }

    @Test
    void pendingOrderItemUpdatesAdjustStockByDeltaAndPreserveSnapshots() {
        SalesOrderResponse order = orderService.createOrder(new CreateOrderRequest(
                customer.customerId(),
                List.of(
                        new OrderItemRequest(mouse.productId(), 2),
                        new OrderItemRequest(keyboard.productId(), 1)
                ),
                "Editable order"
        ));
        assertThat(productService.getProductById(mouse.productId()).stockQuantity()).isEqualTo(8);
        assertThat(productService.getProductById(keyboard.productId()).stockQuantity()).isEqualTo(4);

        // Update mouse unit price after order creation to verify snapshot preservation on replace/quantity edit
        productService.updateProduct(mouse.productId(), new ProductRequest(
                mouse.productName(), mouse.sku(), electronics.categoryId(),
                new BigDecimal("40.00"), 8, true
        ));

        // 1. Add item (monitor x 1)
        order = orderService.addOrderItem(order.orderId(), new OrderItemRequest(monitor.productId(), 1));
        assertThat(order.items()).hasSize(3);
        assertThat(productService.getProductById(monitor.productId()).stockQuantity()).isEqualTo(3);
        // 2*25.50 + 1*100.00 + 1*249.99 = 400.99
        assertThat(order.subtotal()).isEqualByComparingTo("400.99");

        // 2. Update mouse quantity from 2 -> 4 (delta +2 deducts 2 from stock)
        Long mouseItemId = order.items().stream()
                .filter(i -> i.productId().equals(mouse.productId()))
                .findFirst().orElseThrow().orderItemId();
        order = orderService.updateOrderItemQuantity(order.orderId(), mouseItemId,
                new UpdateOrderItemQuantityRequest(4));
        assertThat(productService.getProductById(mouse.productId()).stockQuantity()).isEqualTo(6);
        // 4*25.50 (snapshot!) + 1*100.00 + 1*249.99 = 451.99
        assertThat(order.subtotal()).isEqualByComparingTo("451.99");

        // 3. Remove keyboard item (restores 1 to keyboard stock)
        Long keyboardItemId = order.items().stream()
                .filter(i -> i.productId().equals(keyboard.productId()))
                .findFirst().orElseThrow().orderItemId();
        order = orderService.removeOrderItem(order.orderId(), keyboardItemId);
        assertThat(order.items()).hasSize(2);
        assertThat(productService.getProductById(keyboard.productId()).stockQuantity()).isEqualTo(5);
        assertThat(order.subtotal()).isEqualByComparingTo("351.99");

        // 4. Replace items: mouse 4 -> 1 (restore 3), monitor dropped (restore 1), keyboard 2 (deduct 2)
        order = orderService.replaceOrderItems(order.orderId(), new UpdateOrderItemsRequest(List.of(
                new OrderItemRequest(mouse.productId(), 1),
                new OrderItemRequest(keyboard.productId(), 2)
        )));
        assertThat(productService.getProductById(mouse.productId()).stockQuantity()).isEqualTo(9);
        assertThat(productService.getProductById(monitor.productId()).stockQuantity()).isEqualTo(4);
        assertThat(productService.getProductById(keyboard.productId()).stockQuantity()).isEqualTo(3);
        // mouse snapshot 25.50 + 2*100.00 = 225.50
        assertThat(order.subtotal()).isEqualByComparingTo("225.50");

        // 5. Insufficient delta stock on replace rolls back completely
        Long orderId = order.orderId();
        assertThatThrownBy(() -> orderService.replaceOrderItems(orderId, new UpdateOrderItemsRequest(List.of(
                new OrderItemRequest(mouse.productId(), 2),
                new OrderItemRequest(keyboard.productId(), 10)
        ))))
                .isInstanceOf(InsufficientStockException.class);
        assertThat(productService.getProductById(mouse.productId()).stockQuantity()).isEqualTo(9);
        assertThat(productService.getProductById(keyboard.productId()).stockQuantity()).isEqualTo(3);

        // 6. Remove down to 1 item, then guard rejects removing last remaining item
        Long remainingKeyboardItemId = order.items().stream()
                .filter(i -> i.productId().equals(keyboard.productId()))
                .findFirst().orElseThrow().orderItemId();
        order = orderService.removeOrderItem(orderId, remainingKeyboardItemId);
        assertThat(order.items()).hasSize(1);
        Long lastItemId = order.items().get(0).orderItemId();
        assertThatThrownBy(() -> orderService.removeOrderItem(orderId, lastItemId))
                .isInstanceOf(BusinessRuleException.class)
                .satisfies(ex -> assertThat(((BusinessRuleException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));

        // 7. Once CONFIRMED, item edits are rejected
        orderService.updateOrderStatus(orderId, new UpdateOrderStatusRequest(OrderStatus.CONFIRMED, "Lock order"));
        assertThatThrownBy(() -> orderService.addOrderItem(orderId, new OrderItemRequest(monitor.productId(), 1)))
                .isInstanceOf(BusinessRuleException.class)
                .satisfies(ex -> assertThat(((BusinessRuleException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));
        assertThatThrownBy(() -> orderService.replaceOrderItems(orderId,
                new UpdateOrderItemsRequest(List.of(new OrderItemRequest(monitor.productId(), 1)))))
                .isInstanceOf(BusinessRuleException.class)
                .satisfies(ex -> assertThat(((BusinessRuleException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));
    }

    @Test
    void historicalRecordDeletionRestrictionsPreserveIntegrity() {
        CategoryResponse emptyCategory = categoryService.createCategory(
                new CategoryRequest("Temporary", "No products", true)
        );
        CustomerResponse unusedCustomer = customerService.createCustomer(
                new CustomerRequest("Unused Buyer", "unused@example.com", "+91-9000000000", "1 Test St")
        );
        ProductResponse unusedProduct = productService.createProduct(
                new ProductRequest("Spare Pad", "sp-0001", electronics.categoryId(),
                        new BigDecimal("12.00"), 3, true)
        );

        SalesOrderResponse order = orderService.createOrder(new CreateOrderRequest(
                customer.customerId(),
                List.of(new OrderItemRequest(mouse.productId(), 1)),
                null
        ));

        // Unreferenced rows can be physically deleted
        categoryService.deleteCategory(emptyCategory.categoryId());
        assertThat(categoryRepository.findById(emptyCategory.categoryId())).isEmpty();

        productService.deleteProduct(unusedProduct.productId());
        assertThat(productRepository.findById(unusedProduct.productId())).isEmpty();

        customerService.deleteCustomer(unusedCustomer.customerId());
        assertThat(customerRepository.findById(unusedCustomer.customerId())).isEmpty();

        // Category with products -> deactivated, not deleted
        categoryService.deleteCategory(electronics.categoryId());
        assertThat(categoryService.getCategoryById(electronics.categoryId()).active()).isFalse();

        // Product used in an order -> deactivated, historical order item remains intact
        productService.deleteProduct(mouse.productId());
        assertThat(productService.getProductById(mouse.productId()).active()).isFalse();
        assertThat(orderService.getOrderById(order.orderId()).items()).hasSize(1);

        // Customer with existing orders -> rejected with 409 Conflict
        assertThatThrownBy(() -> customerService.deleteCustomer(customer.customerId()))
                .isInstanceOf(BusinessRuleException.class)
                .satisfies(ex -> assertThat(((BusinessRuleException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));
        assertThat(customerRepository.findById(customer.customerId())).isPresent();
    }
}
