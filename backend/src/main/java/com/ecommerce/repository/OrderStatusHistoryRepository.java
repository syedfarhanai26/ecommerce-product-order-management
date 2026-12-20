package com.ecommerce.repository;

import com.ecommerce.entity.OrderStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrderStatusHistoryRepository extends JpaRepository<OrderStatusHistory, Long> {

    @Query("SELECT h FROM OrderStatusHistory h WHERE h.order.orderId = :orderId ORDER BY h.changedAt ASC, h.historyId ASC")
    List<OrderStatusHistory> findByOrderIdChronological(@Param("orderId") Long orderId);

    @Query("SELECT h FROM OrderStatusHistory h WHERE h.order.orderId IN :orderIds ORDER BY h.changedAt ASC, h.historyId ASC")
    List<OrderStatusHistory> findByOrderIdInChronological(@Param("orderIds") List<Long> orderIds);
}
