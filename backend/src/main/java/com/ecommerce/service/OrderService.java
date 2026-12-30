package com.ecommerce.service;

import com.ecommerce.config.AppProperties;
import com.ecommerce.dto.CreateOrderRequest;
import com.ecommerce.dto.OrderItemRequest;
import com.ecommerce.dto.OrderStatusHistoryResponse;
import com.ecommerce.dto.SalesOrderResponse;
import com.ecommerce.dto.UpdateOrderItemQuantityRequest;
import com.ecommerce.dto.UpdateOrderItemsRequest;
import com.ecommerce.dto.UpdateOrderStatusRequest;
import com.ecommerce.entity.Customer;
import com.ecommerce.entity.OrderItem;
import com.ecommerce.entity.OrderStatusHistory;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.SalesOrder;
import com.ecommerce.enumeration.OrderStatus;
import com.ecommerce.exception.BusinessRuleException;
import com.ecommerce.exception.InsufficientStockException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.mapper.EntityMapper;
import com.ecommerce.repository.CustomerRepository;
import com.ecommerce.repository.OrderItemRepository;
import com.ecommerce.repository.OrderStatusHistoryRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.SalesOrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;

@Service
public class OrderService {

    private static final BigDecimal ZERO_MONEY = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

    private final SalesOrderRepository salesOrderRepository;
    private final OrderItemRepository orderItemRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final AppProperties appProperties;
    private final EntityMapper mapper;

    public OrderService(SalesOrderRepository salesOrderRepository,
                        OrderItemRepository orderItemRepository,
                        OrderStatusHistoryRepository historyRepository,
                        CustomerRepository customerRepository,
                        ProductRepository productRepository,
                        AppProperties appProperties,
                        EntityMapper mapper) {
        this.salesOrderRepository = salesOrderRepository;
        this.orderItemRepository = orderItemRepository;
        this.historyRepository = historyRepository;
        this.customerRepository = customerRepository;
        this.productRepository = productRepository;
        this.appProperties = appProperties;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<SalesOrderResponse> getAllOrders() {
        List<SalesOrder> orders = salesOrderRepository.findAllByOrderDateDesc();
        return mapOrdersBatch(orders);
    }

    @Transactional(readOnly = true)
    public SalesOrderResponse getOrderById(Long orderId) {
        SalesOrder order = salesOrderRepository.findDetailedById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order #" + orderId + " was not found."));
        return buildOrderResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderStatusHistoryResponse> getOrderHistory(Long orderId) {
        ensureOrderExists(orderId);
        return historyRepository.findByOrderIdChronological(orderId).stream()
                .map(mapper::toOrderStatusHistoryResponse)
                .toList();
    }

    @Transactional
    public SalesOrderResponse createOrder(CreateOrderRequest request) {
        Customer customer = customerRepository.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer #" + request.customerId() + " was not found."
                ));

        Map<Long, Integer> requestedQuantities = aggregateItemQuantities(request.items());
        Map<Long, Product> lockedProducts = lockProductsSorted(requestedQuantities.keySet());

        for (Map.Entry<Long, Integer> entry : requestedQuantities.entrySet()) {
            Product product = lockedProducts.get(entry.getKey());
            ensureProductCanBeOrdered(product, entry.getValue());
        }

        Instant now = Instant.now();
        SalesOrder order = new SalesOrder();
        order.setCustomer(customer);
        order.setOrderDate(now);
        order.setStatus(OrderStatus.PENDING);
        order.setNotes(trimOrNull(request.notes()));
        order.setSubtotal(ZERO_MONEY);
        order.setTaxAmount(ZERO_MONEY);
        order.setGrandTotal(ZERO_MONEY);
        SalesOrder savedOrder = salesOrderRepository.save(order);

        List<OrderItem> savedItems = new ArrayList<>();
        for (Map.Entry<Long, Integer> entry : requestedQuantities.entrySet()) {
            Product product = lockedProducts.get(entry.getKey());
            int qty = entry.getValue();

            product.setStockQuantity(product.getStockQuantity() - qty);
            productRepository.save(product);

            BigDecimal snapshotPrice = roundCurrency(product.getUnitPrice());
            BigDecimal lineTotal = calculateLineTotal(snapshotPrice, qty);
            OrderItem item = new OrderItem(savedOrder, product, qty, snapshotPrice, lineTotal);
            savedItems.add(orderItemRepository.save(item));
        }

        applyRecalculatedTotals(savedOrder, savedItems);
        salesOrderRepository.save(savedOrder);

        String remarks = savedOrder.getNotes() != null ? savedOrder.getNotes() : "Order created";
        OrderStatusHistory initialHistory = historyRepository.save(
                new OrderStatusHistory(savedOrder, null, OrderStatus.PENDING, now, remarks)
        );

        return mapper.toSalesOrderResponse(savedOrder, savedItems, List.of(initialHistory));
    }

    @Transactional
    public SalesOrderResponse updateOrderStatus(Long orderId, UpdateOrderStatusRequest request) {
        SalesOrder order = lockOrderOrThrow(orderId);
        OrderStatus current = order.getStatus();
        OrderStatus target = request.status();

        if (!current.canTransitionTo(target)) {
            throw new BusinessRuleException(
                    HttpStatus.CONFLICT,
                    "Cannot change order status from " + current + " to " + target + "."
            );
        }

        List<OrderItem> items = orderItemRepository.findByOrderIdWithProduct(orderId);

        if (target == OrderStatus.CANCELLED) {
            restoreStockForItems(items);
        }

        order.setStatus(target);
        salesOrderRepository.save(order);

        String remarks = trimOrNull(request.remarks());
        if (remarks == null) {
            remarks = target == OrderStatus.CANCELLED
                    ? "Order cancelled; reserved stock restored"
                    : "Status updated to " + target;
        }
        historyRepository.save(new OrderStatusHistory(order, current, target, Instant.now(), remarks));

        return buildOrderResponse(order);
    }

    /**
     * DELETE cancels the order and restores reserved inventory exactly once;
     * historical order rows and status logs are always preserved.
     */
    @Transactional
    public void cancelOrder(Long orderId) {
        updateOrderStatus(orderId, new UpdateOrderStatusRequest(
                OrderStatus.CANCELLED,
                "Order cancelled via delete endpoint"
        ));
    }

    /**
     * Replaces all items on a PENDING order, preserving price snapshots for
     * existing products and adjusting product stock strictly by quantity deltas.
     */
    @Transactional
    public SalesOrderResponse replaceOrderItems(Long orderId, UpdateOrderItemsRequest request) {
        SalesOrder order = lockPendingOrderOrThrow(orderId);
        List<OrderItem> existingItems = orderItemRepository.findByOrderIdWithProduct(orderId);

        Map<Long, OrderItem> existingByProduct = new HashMap<>();
        for (OrderItem existing : existingItems) {
            existingByProduct.put(existing.getProduct().getProductId(), existing);
        }

        Map<Long, Integer> desiredByProduct = aggregateItemQuantities(request.items());
        Set<Long> allProductIds = new TreeSet<>();
        allProductIds.addAll(existingByProduct.keySet());
        allProductIds.addAll(desiredByProduct.keySet());

        Map<Long, Product> lockedProducts = lockProductsSorted(allProductIds);

        for (Long productId : allProductIds) {
            Product product = lockedProducts.get(productId);
            int previousQty = existingByProduct.containsKey(productId)
                    ? existingByProduct.get(productId).getQuantity()
                    : 0;
            int newQty = desiredByProduct.getOrDefault(productId, 0);
            int delta = newQty - previousQty;

            if (newQty > 0 && previousQty == 0 && !product.isActive()) {
                throw new BusinessRuleException(
                        HttpStatus.BAD_REQUEST,
                        "Product \"" + product.getProductName() + "\" is inactive and cannot be added."
                );
            }
            if (delta > 0 && product.getStockQuantity() < delta) {
                throw buildInsufficientStock(product, delta);
            }
        }

        List<OrderItem> retainedItems = new ArrayList<>();
        for (Long productId : allProductIds) {
            Product product = lockedProducts.get(productId);
            OrderItem existing = existingByProduct.get(productId);
            int previousQty = existing != null ? existing.getQuantity() : 0;
            int newQty = desiredByProduct.getOrDefault(productId, 0);
            int delta = newQty - previousQty;

            adjustStock(product, -delta);

            if (newQty == 0 && existing != null) {
                orderItemRepository.delete(existing);
            } else if (existing != null) {
                existing.setQuantity(newQty);
                existing.setLineTotal(calculateLineTotal(existing.getUnitPrice(), newQty));
                retainedItems.add(orderItemRepository.save(existing));
            } else if (newQty > 0) {
                BigDecimal snapshotPrice = roundCurrency(product.getUnitPrice());
                OrderItem created = new OrderItem(
                        order, product, newQty, snapshotPrice, calculateLineTotal(snapshotPrice, newQty)
                );
                retainedItems.add(orderItemRepository.save(created));
            }
        }

        retainedItems.sort(Comparator.comparing(OrderItem::getOrderItemId));
        applyRecalculatedTotals(order, retainedItems);
        salesOrderRepository.save(order);

        return buildOrderResponse(order);
    }

    @Transactional
    public SalesOrderResponse addOrderItem(Long orderId, OrderItemRequest request) {
        SalesOrder order = lockPendingOrderOrThrow(orderId);
        int requestedQty = validatePositiveQuantity(request.quantity());
        Product product = lockSingleProduct(request.productId());

        ensureProductCanBeOrdered(product, requestedQty);

        List<OrderItem> currentItems = orderItemRepository.findByOrderIdWithProduct(orderId);
        OrderItem existingForProduct = currentItems.stream()
                .filter(i -> i.getProduct().getProductId().equals(product.getProductId()))
                .findFirst()
                .orElse(null);

        adjustStock(product, -requestedQty);

        if (existingForProduct != null) {
            int updatedQty = existingForProduct.getQuantity() + requestedQty;
            existingForProduct.setQuantity(updatedQty);
            existingForProduct.setLineTotal(calculateLineTotal(existingForProduct.getUnitPrice(), updatedQty));
            orderItemRepository.save(existingForProduct);
        } else {
            BigDecimal snapshotPrice = roundCurrency(product.getUnitPrice());
            OrderItem newItem = new OrderItem(
                    order, product, requestedQty, snapshotPrice, calculateLineTotal(snapshotPrice, requestedQty)
            );
            currentItems.add(orderItemRepository.save(newItem));
        }

        applyRecalculatedTotals(order, currentItems);
        salesOrderRepository.save(order);
        return buildOrderResponse(order);
    }

    @Transactional
    public SalesOrderResponse updateOrderItemQuantity(Long orderId,
                                                      Long orderItemId,
                                                      UpdateOrderItemQuantityRequest request) {
        SalesOrder order = lockPendingOrderOrThrow(orderId);
        int newQty = validatePositiveQuantity(request.quantity());

        OrderItem item = orderItemRepository.findByIdAndOrderId(orderItemId, orderId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Order item #" + orderItemId + " was not found on order #" + orderId + "."
                ));

        Product product = lockSingleProduct(item.getProduct().getProductId());
        int delta = newQty - item.getQuantity();
        if (delta > 0 && product.getStockQuantity() < delta) {
            throw buildInsufficientStock(product, delta);
        }

        adjustStock(product, -delta);
        item.setQuantity(newQty);
        item.setLineTotal(calculateLineTotal(item.getUnitPrice(), newQty));
        orderItemRepository.save(item);

        List<OrderItem> updatedItems = orderItemRepository.findByOrderIdWithProduct(orderId);
        applyRecalculatedTotals(order, updatedItems);
        salesOrderRepository.save(order);
        return buildOrderResponse(order);
    }

    @Transactional
    public SalesOrderResponse removeOrderItem(Long orderId, Long orderItemId) {
        SalesOrder order = lockPendingOrderOrThrow(orderId);
        List<OrderItem> currentItems = orderItemRepository.findByOrderIdWithProduct(orderId);

        OrderItem target = currentItems.stream()
                .filter(i -> i.getOrderItemId().equals(orderItemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Order item #" + orderItemId + " was not found on order #" + orderId + "."
                ));

        if (currentItems.size() <= 1) {
            throw new BusinessRuleException(
                    HttpStatus.CONFLICT,
                    "An order must keep at least one item. Cancel the order instead."
            );
        }

        Product product = lockSingleProduct(target.getProduct().getProductId());
        adjustStock(product, target.getQuantity());
        orderItemRepository.delete(target);

        List<OrderItem> remaining = currentItems.stream()
                .filter(i -> !i.getOrderItemId().equals(orderItemId))
                .toList();
        applyRecalculatedTotals(order, remaining);
        salesOrderRepository.save(order);
        return buildOrderResponse(order);
    }

    public List<SalesOrderResponse> mapOrdersBatch(List<SalesOrder> orders) {
        if (orders.isEmpty()) {
            return Collections.emptyList();
        }
        List<Long> orderIds = orders.stream().map(SalesOrder::getOrderId).toList();

        Map<Long, List<OrderItem>> itemsByOrder = new LinkedHashMap<>();
        for (OrderItem item : orderItemRepository.findByOrderIdInWithProduct(orderIds)) {
            itemsByOrder.computeIfAbsent(item.getOrder().getOrderId(), k -> new ArrayList<>()).add(item);
        }

        Map<Long, List<OrderStatusHistory>> historyByOrder = new LinkedHashMap<>();
        for (OrderStatusHistory entry : historyRepository.findByOrderIdInChronological(orderIds)) {
            historyByOrder.computeIfAbsent(entry.getOrder().getOrderId(), k -> new ArrayList<>()).add(entry);
        }

        return orders.stream()
                .map(order -> mapper.toSalesOrderResponse(
                        order,
                        itemsByOrder.getOrDefault(order.getOrderId(), List.of()),
                        historyByOrder.getOrDefault(order.getOrderId(), List.of())
                ))
                .toList();
    }

    private SalesOrderResponse buildOrderResponse(SalesOrder order) {
        List<OrderItem> items = orderItemRepository.findByOrderIdWithProduct(order.getOrderId());
        List<OrderStatusHistory> history = historyRepository.findByOrderIdChronological(order.getOrderId());
        return mapper.toSalesOrderResponse(order, items, history);
    }

    private void applyRecalculatedTotals(SalesOrder order, List<OrderItem> items) {
        BigDecimal subtotal = items.stream()
                .map(OrderItem::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        subtotal = roundCurrency(subtotal);

        BigDecimal taxRate = appProperties.getTaxRate();
        if (taxRate.compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessRuleException(HttpStatus.INTERNAL_SERVER_ERROR, "Configured tax rate cannot be negative.");
        }

        BigDecimal taxAmount = roundCurrency(subtotal.multiply(taxRate));
        BigDecimal grandTotal = roundCurrency(subtotal.add(taxAmount));

        order.setSubtotal(subtotal);
        order.setTaxAmount(taxAmount);
        order.setGrandTotal(grandTotal);
    }

    private void restoreStockForItems(List<OrderItem> items) {
        Map<Long, Integer> restoreByProduct = new TreeMap<>();
        for (OrderItem item : items) {
            Long productId = item.getProduct().getProductId();
            restoreByProduct.merge(productId, item.getQuantity(), Integer::sum);
        }
        Map<Long, Product> lockedProducts = lockProductsSorted(restoreByProduct.keySet());
        for (Map.Entry<Long, Integer> entry : restoreByProduct.entrySet()) {
            Product product = lockedProducts.get(entry.getKey());
            adjustStock(product, entry.getValue());
        }
    }

    private void adjustStock(Product product, int stockDelta) {
        int nextStock = product.getStockQuantity() + stockDelta;
        if (nextStock < 0) {
            throw buildInsufficientStock(product, -stockDelta);
        }
        product.setStockQuantity(nextStock);
        productRepository.save(product);
    }

    private Map<Long, Integer> aggregateItemQuantities(List<OrderItemRequest> items) {
        if (items == null || items.isEmpty()) {
            throw new BusinessRuleException(
                    HttpStatus.BAD_REQUEST,
                    "An order must contain at least one item.",
                    Map.of("items", "At least one order item is required")
            );
        }

        Map<Long, Integer> aggregated = new TreeMap<>();
        for (OrderItemRequest item : items) {
            if (item == null || item.productId() == null) {
                throw new BusinessRuleException(HttpStatus.BAD_REQUEST, "Product ID is required for every item.");
            }
            int qty = validatePositiveQuantity(item.quantity());
            aggregated.merge(item.productId(), qty, Integer::sum);
        }
        return aggregated;
    }

    private Map<Long, Product> lockProductsSorted(Set<Long> productIds) {
        List<Long> sortedIds = productIds.stream().sorted().toList();
        Map<Long, Product> locked = new LinkedHashMap<>();
        for (Long productId : sortedIds) {
            locked.put(productId, lockSingleProduct(productId));
        }
        return locked;
    }

    private Product lockSingleProduct(Long productId) {
        return productRepository.findByIdForUpdate(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product #" + productId + " was not found."));
    }

    private SalesOrder lockOrderOrThrow(Long orderId) {
        return salesOrderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order #" + orderId + " was not found."));
    }

    private SalesOrder lockPendingOrderOrThrow(Long orderId) {
        SalesOrder order = lockOrderOrThrow(orderId);
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new BusinessRuleException(
                    HttpStatus.CONFLICT,
                    "Order items can only be modified while the order is PENDING (current status: "
                            + order.getStatus() + ")."
            );
        }
        return order;
    }

    private void ensureOrderExists(Long orderId) {
        if (!salesOrderRepository.existsById(orderId)) {
            throw new ResourceNotFoundException("Order #" + orderId + " was not found.");
        }
    }

    private void ensureProductCanBeOrdered(Product product, int requestedQty) {
        if (!product.isActive()) {
            throw new BusinessRuleException(
                    HttpStatus.BAD_REQUEST,
                    "Product \"" + product.getProductName() + "\" is inactive and unavailable."
            );
        }
        if (product.getStockQuantity() < requestedQty) {
            throw buildInsufficientStock(product, requestedQty);
        }
    }

    private InsufficientStockException buildInsufficientStock(Product product, int requestedQty) {
        String message = "Insufficient stock for " + product.getSku()
                + " (available: " + product.getStockQuantity()
                + ", requested: " + requestedQty + ")";
        return new InsufficientStockException(
                message,
                Map.of("quantity", "Requested quantity exceeds available stock (" + product.getStockQuantity() + ")")
        );
    }

    private int validatePositiveQuantity(Integer quantity) {
        if (quantity == null || quantity < 1) {
            throw new BusinessRuleException(
                    HttpStatus.BAD_REQUEST,
                    "Order item quantity must be at least 1.",
                    Map.of("quantity", "Quantity must be a positive integer")
            );
        }
        return quantity;
    }

    private BigDecimal calculateLineTotal(BigDecimal unitPrice, int quantity) {
        return roundCurrency(unitPrice.multiply(BigDecimal.valueOf(quantity)));
    }

    private BigDecimal roundCurrency(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private String trimOrNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
