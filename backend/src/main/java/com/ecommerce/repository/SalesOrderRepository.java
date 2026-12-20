package com.ecommerce.repository;

import com.ecommerce.entity.SalesOrder;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {

    boolean existsByCustomerCustomerId(Long customerId);

    @EntityGraph(attributePaths = {"customer"})
    @Query("SELECT o FROM SalesOrder o ORDER BY o.orderDate DESC, o.orderId DESC")
    List<SalesOrder> findAllByOrderDateDesc();

    @EntityGraph(attributePaths = {"customer"})
    @Query("SELECT o FROM SalesOrder o WHERE o.orderId = :orderId")
    Optional<SalesOrder> findDetailedById(@Param("orderId") Long orderId);

    /**
     * Locks the order row before state transitions, cancellation stock restoration,
     * or line-item updates to prevent double cancellation or concurrent edits.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM SalesOrder o WHERE o.orderId = :orderId")
    Optional<SalesOrder> findByIdForUpdate(@Param("orderId") Long orderId);
}
