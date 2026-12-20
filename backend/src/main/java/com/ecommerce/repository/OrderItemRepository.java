package com.ecommerce.repository;

import com.ecommerce.entity.OrderItem;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    boolean existsByProductProductId(Long productId);

    @EntityGraph(attributePaths = {"product"})
    @Query("SELECT oi FROM OrderItem oi WHERE oi.order.orderId = :orderId ORDER BY oi.orderItemId ASC")
    List<OrderItem> findByOrderIdWithProduct(@Param("orderId") Long orderId);

    @EntityGraph(attributePaths = {"product"})
    @Query("SELECT oi FROM OrderItem oi WHERE oi.order.orderId IN :orderIds ORDER BY oi.orderItemId ASC")
    List<OrderItem> findByOrderIdInWithProduct(@Param("orderIds") List<Long> orderIds);

    @EntityGraph(attributePaths = {"product"})
    @Query("SELECT oi FROM OrderItem oi WHERE oi.orderItemId = :orderItemId AND oi.order.orderId = :orderId")
    Optional<OrderItem> findByIdAndOrderId(@Param("orderItemId") Long orderItemId,
                                           @Param("orderId") Long orderId);
}
