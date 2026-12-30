package com.ecommerce.controller;

import com.ecommerce.dto.CategoryRequest;
import com.ecommerce.dto.CreateOrderRequest;
import com.ecommerce.dto.CustomerRequest;
import com.ecommerce.dto.LoginRequest;
import com.ecommerce.dto.OrderItemRequest;
import com.ecommerce.dto.ProductRequest;
import com.ecommerce.dto.UpdateOrderItemQuantityRequest;
import com.ecommerce.dto.UpdateOrderItemsRequest;
import com.ecommerce.dto.UpdateOrderStatusRequest;
import com.ecommerce.enumeration.OrderStatus;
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
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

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

    private String adminToken;

    @BeforeEach
    void cleanDatabase() throws Exception {
        historyRepository.deleteAll();
        orderItemRepository.deleteAll();
        salesOrderRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        customerRepository.deleteAll();

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new LoginRequest("test-admin", "test-admin-secret-2026"))))
                .andExpect(status().isOk())
                .andReturn();
        adminToken = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .get("accessToken")
                .asString();
    }

    private ResultActions performAuthed(MockHttpServletRequestBuilder requestBuilder) throws Exception {
        return mockMvc.perform(requestBuilder.header("Authorization", "Bearer " + adminToken));
    }

    @Test
    void categoryCrudAndValidationAndDuplicateHandling() throws Exception {
        // Validation error -> 400 with fieldErrors
        performAuthed(post("/api/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CategoryRequest(" ", "desc", true))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.categoryName").exists());

        // Create -> 201 + Location
        MvcResult createResult = performAuthed(post("/api/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CategoryRequest("Electronics", "Devices", true))))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", containsString("/api/categories/")))
                .andExpect(jsonPath("$.categoryName").value("Electronics"))
                .andExpect(jsonPath("$.active").value(true))
                .andExpect(jsonPath("$.productCount").value(0))
                .andReturn();

        long categoryId = readId(createResult, "categoryId");

        // Duplicate (case-insensitive) -> 409
        performAuthed(post("/api/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CategoryRequest("electronics", "Dup", true))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.fieldErrors.categoryName").exists());

        // Read all & by ID
        performAuthed(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        performAuthed(get("/api/categories/{id}", categoryId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.description").value("Devices"));

        // Update -> 200
        performAuthed(put("/api/categories/{id}", categoryId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CategoryRequest("Consumer Electronics", "Updated desc", true))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categoryName").value("Consumer Electronics"))
                .andExpect(jsonPath("$.description").value("Updated desc"));

        // Delete unreferenced -> 204 and 404 afterwards
        performAuthed(delete("/api/categories/{id}", categoryId))
                .andExpect(status().isNoContent());

        performAuthed(get("/api/categories/{id}", categoryId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void productCrudUsesLowercaseSkuAndValidatesConstraints() throws Exception {
        long categoryId = createCategory("Peripherals", "Input devices");

        // Create -> 201 with lowercase 'sku' JSON key
        MvcResult createResult = performAuthed(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new ProductRequest("Wireless Mouse", "wm-1001", categoryId,
                                        new BigDecimal("24.99"), 15, true))))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", containsString("/api/products/")))
                .andExpect(jsonPath("$.sku").value("WM-1001"))
                .andExpect(jsonPath("$.SKU").doesNotExist())
                .andExpect(jsonPath("$.categoryName").value("Peripherals"))
                .andReturn();

        long productId = readId(createResult, "productId");

        // Duplicate SKU -> 409
        performAuthed(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new ProductRequest("Clone Mouse", "WM-1001", categoryId,
                                        new BigDecimal("19.99"), 5, true))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.fieldErrors.sku").exists());

        // Negative price & stock -> 400
        performAuthed(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new ProductRequest("Bad Product", "bp-1", categoryId,
                                        new BigDecimal("-1.00"), -5, true))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.unitPrice").exists())
                .andExpect(jsonPath("$.fieldErrors.stockQuantity").exists());

        // Unknown category -> 404
        performAuthed(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new ProductRequest("Orphan", "or-1", 99999L,
                                        new BigDecimal("10.00"), 1, true))))
                .andExpect(status().isNotFound());

        // Update -> 200
        performAuthed(put("/api/products/{id}", productId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new ProductRequest("Pro Wireless Mouse", "wm-1001", categoryId,
                                        new BigDecimal("29.99"), 20, true))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.productName").value("Pro Wireless Mouse"))
                .andExpect(jsonPath("$.unitPrice").value(29.99))
                .andExpect(jsonPath("$.stockQuantity").value(20));

        // Read all & by ID
        performAuthed(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        performAuthed(get("/api/products/{id}", productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sku").value("WM-1001"));

        // Deleting category with product soft-deactivates it instead of deleting
        performAuthed(delete("/api/categories/{id}", categoryId))
                .andExpect(status().isNoContent());
        performAuthed(get("/api/categories/{id}", categoryId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        // Deleting unreferenced product removes it
        performAuthed(delete("/api/products/{id}", productId))
                .andExpect(status().isNoContent());
        performAuthed(get("/api/products/{id}", productId))
                .andExpect(status().isNotFound());
    }

    @Test
    void customerCrudAndDuplicateEmailValidation() throws Exception {
        // Invalid email -> 400
        performAuthed(post("/api/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CustomerRequest("Bad Email", "not-an-email", "123", "Addr"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.email").exists());

        MvcResult createResult = performAuthed(post("/api/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CustomerRequest("Asha Retailers", "Asha@Example.com", "+91-9876543210", "Bengaluru"))))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", containsString("/api/customers/")))
                .andExpect(jsonPath("$.email").value("asha@example.com"))
                .andReturn();

        long customerId = readId(createResult, "customerId");

        // Duplicate email -> 409
        performAuthed(post("/api/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CustomerRequest("Other", "asha@example.com", "+91-1111111111", "Mysuru"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.fieldErrors.email").exists());

        // Update -> 200
        performAuthed(put("/api/customers/{id}", customerId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CustomerRequest("Asha Retail Pvt Ltd", "asha@example.com", "+91-9876543211", "MG Road"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customerName").value("Asha Retail Pvt Ltd"));

        // List & Get
        performAuthed(get("/api/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        performAuthed(get("/api/customers/{id}", customerId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.address").value("MG Road"));

        // Delete unreferenced -> 204
        performAuthed(delete("/api/customers/{id}", customerId))
                .andExpect(status().isNoContent());
        performAuthed(get("/api/customers/{id}", customerId))
                .andExpect(status().isNotFound());
    }

    @Test
    void orderApiEndToEndWorkflowItemEditsCancellationAndDashboard() throws Exception {
        long categoryId = createCategory("Hardware", "Retail hardware");
        long mouseId = createProduct("Wireless Mouse", "WM-1", categoryId, "25.00", 8, true);
        long keyboardId = createProduct("Keyboard", "KB-1", categoryId, "75.00", 20, true);
        long customerId = createCustomer("Demo Store", "demo@example.com");

        // Invalid quantity 0 -> 400
        performAuthed(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateOrderRequest(
                                customerId, List.of(new OrderItemRequest(mouseId, 0)), null))))
                .andExpect(status().isBadRequest());

        // Insufficient stock -> 409
        performAuthed(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateOrderRequest(
                                customerId, List.of(new OrderItemRequest(mouseId, 99)), null))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.fieldErrors.quantity").exists());

        // Create multi-product order -> 201
        MvcResult orderResult = performAuthed(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateOrderRequest(
                                customerId,
                                List.of(
                                        new OrderItemRequest(mouseId, 2),
                                        new OrderItemRequest(keyboardId, 1)
                                ),
                                "Initial order"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", containsString("/api/orders/")))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.subtotal").value(125.00))
                .andExpect(jsonPath("$.taxAmount").value(0.00))
                .andExpect(jsonPath("$.grandTotal").value(125.00))
                .andExpect(jsonPath("$.items", hasSize(2)))
                .andExpect(jsonPath("$.items[0].sku").exists())
                .andExpect(jsonPath("$.items[0].SKU").doesNotExist())
                .andExpect(jsonPath("$.statusHistory", hasSize(1)))
                .andReturn();

        JsonNode orderJson = objectMapper.readTree(orderResult.getResponse().getContentAsString());
        long orderId = orderJson.get("orderId").asLong();
        long mouseItemId = orderJson.get("items").get(0).get("orderItemId").asLong();

        // Update item quantity via PATCH /items/{itemId}
        performAuthed(patch("/api/orders/{orderId}/items/{itemId}", orderId, mouseItemId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateOrderItemQuantityRequest(3))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subtotal").value(150.00))
                .andExpect(jsonPath("$.grandTotal").value(150.00));

        // Replace items via PUT /items
        performAuthed(put("/api/orders/{orderId}/items", orderId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateOrderItemsRequest(List.of(
                                new OrderItemRequest(mouseId, 2),
                                new OrderItemRequest(keyboardId, 2)
                        )))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subtotal").value(200.00));

        // Dashboard reflects 1 low-stock active product (mouse stock 8 - 2 = 6 <= 10) and sales 200.00
        performAuthed(get("/api/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCategories").value(1))
                .andExpect(jsonPath("$.totalProducts").value(2))
                .andExpect(jsonPath("$.totalCustomers").value(1))
                .andExpect(jsonPath("$.totalOrders").value(1))
                .andExpect(jsonPath("$.lowStockCount").value(1))
                .andExpect(jsonPath("$.totalSalesAmount").value(200.00))
                .andExpect(jsonPath("$.orderStatusSummary", hasSize(6)))
                .andExpect(jsonPath("$.recentOrders", hasSize(1)))
                .andExpect(jsonPath("$.lowStockProducts", hasSize(1)));

        // Customer with orders cannot be deleted -> 409
        performAuthed(delete("/api/customers/{id}", customerId))
                .andExpect(status().isConflict());

        // Product referenced in order is soft-deactivated on DELETE
        performAuthed(delete("/api/products/{id}", keyboardId))
                .andExpect(status().isNoContent());
        performAuthed(get("/api/products/{id}", keyboardId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        // Invalid status jump -> 409
        performAuthed(patch("/api/orders/{id}/status", orderId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new UpdateOrderStatusRequest(OrderStatus.DELIVERED, "Jump"))))
                .andExpect(status().isConflict());

        // Valid transition PENDING -> CONFIRMED -> 200
        performAuthed(patch("/api/orders/{id}/status", orderId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new UpdateOrderStatusRequest(OrderStatus.CONFIRMED, "Verified"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        // Cancel via DELETE /api/orders/{id} -> 204 and restores stock
        performAuthed(delete("/api/orders/{id}", orderId))
                .andExpect(status().isNoContent());

        performAuthed(get("/api/products/{id}", mouseId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stockQuantity").value(8));

        // Double cancellation via DELETE returns 409 and does NOT restore stock twice
        performAuthed(delete("/api/orders/{id}", orderId))
                .andExpect(status().isConflict());

        performAuthed(get("/api/products/{id}", mouseId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stockQuantity").value(8));

        // History contains PENDING -> CONFIRMED -> CANCELLED
        performAuthed(get("/api/orders/{id}/history", orderId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].status").value("PENDING"))
                .andExpect(jsonPath("$[1].status").value("CONFIRMED"))
                .andExpect(jsonPath("$[2].status").value("CANCELLED"));

        // Dashboard excludes cancelled order from totalSalesAmount
        performAuthed(get("/api/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOrders").value(1))
                .andExpect(jsonPath("$.totalSalesAmount").value(0.00));

        assertThat(historyRepository.count()).isEqualTo(3);
    }

    private long createCategory(String name, String description) throws Exception {
        MvcResult result = performAuthed(post("/api/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CategoryRequest(name, description, true))))
                .andExpect(status().isCreated())
                .andReturn();
        return readId(result, "categoryId");
    }

    private long createProduct(String name, String sku, long categoryId,
                               String price, int stock, boolean active) throws Exception {
        MvcResult result = performAuthed(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new ProductRequest(name, sku, categoryId, new BigDecimal(price), stock, active))))
                .andExpect(status().isCreated())
                .andReturn();
        return readId(result, "productId");
    }

    private long createCustomer(String name, String email) throws Exception {
        MvcResult result = performAuthed(post("/api/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CustomerRequest(name, email, "+91-9876543210", "Bengaluru"))))
                .andExpect(status().isCreated())
                .andReturn();
        return readId(result, "customerId");
    }

    private long readId(MvcResult result, String fieldName) throws Exception {
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get(fieldName).asLong();
    }
}
