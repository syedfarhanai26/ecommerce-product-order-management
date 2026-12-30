package com.ecommerce.controller;

import com.ecommerce.dto.CreateOrderRequest;
import com.ecommerce.dto.OrderItemRequest;
import com.ecommerce.dto.OrderStatusHistoryResponse;
import com.ecommerce.dto.SalesOrderResponse;
import com.ecommerce.dto.UpdateOrderItemQuantityRequest;
import com.ecommerce.dto.UpdateOrderItemsRequest;
import com.ecommerce.dto.UpdateOrderStatusRequest;
import com.ecommerce.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<SalesOrderResponse> getAllOrders() {
        return orderService.getAllOrders();
    }

    @GetMapping("/{orderId}")
    public SalesOrderResponse getOrderById(@PathVariable Long orderId) {
        return orderService.getOrderById(orderId);
    }

    @PostMapping
    public ResponseEntity<SalesOrderResponse> createOrder(@Valid @RequestBody CreateOrderRequest request) {
        SalesOrderResponse created = orderService.createOrder(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{orderId}")
                .buildAndExpand(created.orderId())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PatchMapping("/{orderId}/status")
    public SalesOrderResponse updateOrderStatus(@PathVariable Long orderId,
                                                @Valid @RequestBody UpdateOrderStatusRequest request) {
        return orderService.updateOrderStatus(orderId, request);
    }

    @DeleteMapping("/{orderId}")
    public ResponseEntity<Void> cancelOrder(@PathVariable Long orderId) {
        orderService.cancelOrder(orderId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{orderId}/history")
    public List<OrderStatusHistoryResponse> getOrderHistory(@PathVariable Long orderId) {
        return orderService.getOrderHistory(orderId);
    }

    @PutMapping("/{orderId}/items")
    public SalesOrderResponse replaceOrderItems(@PathVariable Long orderId,
                                                @Valid @RequestBody UpdateOrderItemsRequest request) {
        return orderService.replaceOrderItems(orderId, request);
    }

    @PostMapping("/{orderId}/items")
    public SalesOrderResponse addOrderItem(@PathVariable Long orderId,
                                           @Valid @RequestBody OrderItemRequest request) {
        return orderService.addOrderItem(orderId, request);
    }

    @PatchMapping("/{orderId}/items/{orderItemId}")
    public SalesOrderResponse updateOrderItemQuantity(@PathVariable Long orderId,
                                                      @PathVariable Long orderItemId,
                                                      @Valid @RequestBody UpdateOrderItemQuantityRequest request) {
        return orderService.updateOrderItemQuantity(orderId, orderItemId, request);
    }

    @DeleteMapping("/{orderId}/items/{orderItemId}")
    public SalesOrderResponse removeOrderItem(@PathVariable Long orderId,
                                              @PathVariable Long orderItemId) {
        return orderService.removeOrderItem(orderId, orderItemId);
    }
}
