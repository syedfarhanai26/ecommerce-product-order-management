package com.ecommerce.service;

import com.ecommerce.dto.ProductRequest;
import com.ecommerce.dto.ProductResponse;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Product;
import com.ecommerce.exception.BusinessRuleException;
import com.ecommerce.exception.DuplicateResourceException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.mapper.EntityMapper;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.OrderItemRepository;
import com.ecommerce.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final OrderItemRepository orderItemRepository;
    private final EntityMapper mapper;

    public ProductService(ProductRepository productRepository,
                          CategoryRepository categoryRepository,
                          OrderItemRepository orderItemRepository,
                          EntityMapper mapper) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.orderItemRepository = orderItemRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll().stream()
                .sorted(Comparator.comparing(Product::getProductId))
                .map(mapper::toProductResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long productId) {
        return mapper.toProductResponse(findDetailedProductOrThrow(productId));
    }

    @Transactional
    public ProductResponse createProduct(ProductRequest request) {
        validatePriceAndStock(request.unitPrice(), request.stockQuantity());
        String normalizedSku = normalizeSku(request.sku());
        if (productRepository.existsBySkuIgnoreCase(normalizedSku)) {
            throw new DuplicateResourceException(
                    "SKU \"" + normalizedSku + "\" already exists.",
                    Map.of("sku", "SKU must be unique")
            );
        }

        Category category = findCategoryOrThrow(request.categoryId());
        Product product = new Product(
                request.productName().trim(),
                normalizedSku,
                category,
                request.unitPrice().setScale(2, RoundingMode.HALF_UP),
                request.stockQuantity(),
                Boolean.TRUE.equals(request.active())
        );

        Product saved = productRepository.save(product);
        return mapper.toProductResponse(saved);
    }

    @Transactional
    public ProductResponse updateProduct(Long productId, ProductRequest request) {
        validatePriceAndStock(request.unitPrice(), request.stockQuantity());
        Product product = findDetailedProductOrThrow(productId);
        String normalizedSku = normalizeSku(request.sku());

        if (productRepository.existsBySkuIgnoreCaseAndProductIdNot(normalizedSku, productId)) {
            throw new DuplicateResourceException(
                    "SKU \"" + normalizedSku + "\" already exists.",
                    Map.of("sku", "SKU must be unique")
            );
        }

        Category category = findCategoryOrThrow(request.categoryId());
        product.setProductName(request.productName().trim());
        product.setSku(normalizedSku);
        product.setCategory(category);
        product.setUnitPrice(request.unitPrice().setScale(2, RoundingMode.HALF_UP));
        product.setStockQuantity(request.stockQuantity());
        product.setActive(Boolean.TRUE.equals(request.active()));

        Product updated = productRepository.save(product);
        return mapper.toProductResponse(updated);
    }

    /**
     * Protects historical order items: if referenced by any OrderItem,
     * the product is deactivated instead of physically deleted.
     */
    @Transactional
    public void deleteProduct(Long productId) {
        Product product = findDetailedProductOrThrow(productId);
        if (orderItemRepository.existsByProductProductId(productId)) {
            product.setActive(false);
            productRepository.save(product);
        } else {
            productRepository.delete(product);
        }
    }

    private void validatePriceAndStock(BigDecimal unitPrice, Integer stockQuantity) {
        if (unitPrice == null || unitPrice.compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessRuleException(
                    org.springframework.http.HttpStatus.BAD_REQUEST,
                    "Unit price cannot be negative.",
                    Map.of("unitPrice", "Unit price must be 0 or greater")
            );
        }
        if (stockQuantity == null || stockQuantity < 0) {
            throw new BusinessRuleException(
                    org.springframework.http.HttpStatus.BAD_REQUEST,
                    "Stock quantity cannot be negative.",
                    Map.of("stockQuantity", "Stock quantity must be 0 or greater")
            );
        }
    }

    private Product findDetailedProductOrThrow(Long productId) {
        return productRepository.findDetailedById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product #" + productId + " was not found."));
    }

    private Category findCategoryOrThrow(Long categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category #" + categoryId + " was not found."));
    }

    private String normalizeSku(String sku) {
        return sku.trim().toUpperCase(Locale.ROOT);
    }
}
