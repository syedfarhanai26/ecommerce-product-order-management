package com.ecommerce.repository;

import com.ecommerce.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    boolean existsBySkuIgnoreCase(String sku);

    boolean existsBySkuIgnoreCaseAndProductIdNot(String sku, Long productId);

    boolean existsByCategoryCategoryId(Long categoryId);

    long countByCategoryCategoryId(Long categoryId);

    long countByActiveTrue();

    @Override
    @EntityGraph(attributePaths = "category")
    List<Product> findAll();

    @EntityGraph(attributePaths = "category")
    @Query("SELECT p FROM Product p WHERE p.productId = :productId")
    Optional<Product> findDetailedById(@Param("productId") Long productId);

    @EntityGraph(attributePaths = "category")
    @Query("SELECT p FROM Product p WHERE p.active = true AND p.stockQuantity <= :threshold ORDER BY p.stockQuantity ASC, p.productId ASC")
    List<Product> findLowStockActiveProducts(@Param("threshold") int threshold);

    /**
     * Acquires a pessimistic write lock on the product row to prevent concurrent
     * overselling or lost inventory updates during order creation/edits/cancellation.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.productId = :productId")
    Optional<Product> findByIdForUpdate(@Param("productId") Long productId);

    @Query("SELECT p.category.categoryId, COUNT(p) FROM Product p GROUP BY p.category.categoryId")
    List<Object[]> countProductsGroupedByCategory();
}
