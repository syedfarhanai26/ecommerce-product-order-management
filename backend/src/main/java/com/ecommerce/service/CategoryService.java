package com.ecommerce.service;

import com.ecommerce.dto.CategoryRequest;
import com.ecommerce.dto.CategoryResponse;
import com.ecommerce.entity.Category;
import com.ecommerce.exception.DuplicateResourceException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.mapper.EntityMapper;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.ProductRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final EntityMapper mapper;

    public CategoryService(CategoryRepository categoryRepository,
                           ProductRepository productRepository,
                           EntityMapper mapper) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {
        Map<Long, Long> productCounts = new HashMap<>();
        for (Object[] row : productRepository.countProductsGroupedByCategory()) {
            productCounts.put((Long) row[0], (Long) row[1]);
        }

        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "categoryId")).stream()
                .map(category -> mapper.toCategoryResponse(
                        category,
                        productCounts.getOrDefault(category.getCategoryId(), 0L)
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategoryById(Long categoryId) {
        Category category = findCategoryOrThrow(categoryId);
        long productCount = productRepository.countByCategoryCategoryId(categoryId);
        return mapper.toCategoryResponse(category, productCount);
    }

    @Transactional
    public CategoryResponse createCategory(CategoryRequest request) {
        String normalizedName = request.categoryName().trim();
        if (categoryRepository.existsByCategoryNameIgnoreCase(normalizedName)) {
            throw new DuplicateResourceException(
                    "Category \"" + normalizedName + "\" already exists.",
                    Map.of("categoryName", "Category name must be unique")
            );
        }

        Category category = new Category(
                normalizedName,
                normalizeOptional(request.description()),
                Boolean.TRUE.equals(request.active())
        );
        Category saved = categoryRepository.save(category);
        return mapper.toCategoryResponse(saved, 0L);
    }

    @Transactional
    public CategoryResponse updateCategory(Long categoryId, CategoryRequest request) {
        Category category = findCategoryOrThrow(categoryId);
        String normalizedName = request.categoryName().trim();

        if (categoryRepository.existsByCategoryNameIgnoreCaseAndCategoryIdNot(normalizedName, categoryId)) {
            throw new DuplicateResourceException(
                    "Category \"" + normalizedName + "\" already exists.",
                    Map.of("categoryName", "Category name must be unique")
            );
        }

        category.setCategoryName(normalizedName);
        category.setDescription(normalizeOptional(request.description()));
        category.setActive(Boolean.TRUE.equals(request.active()));

        Category updated = categoryRepository.save(category);
        long productCount = productRepository.countByCategoryCategoryId(categoryId);
        return mapper.toCategoryResponse(updated, productCount);
    }

    /**
     * Preserves product relationships: deactivates categories that still have linked products
     * and physically deletes only unreferenced categories.
     */
    @Transactional
    public void deleteCategory(Long categoryId) {
        Category category = findCategoryOrThrow(categoryId);
        if (productRepository.existsByCategoryCategoryId(categoryId)) {
            category.setActive(false);
            categoryRepository.save(category);
        } else {
            categoryRepository.delete(category);
        }
    }

    private Category findCategoryOrThrow(Long categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category #" + categoryId + " was not found."));
    }

    private String normalizeOptional(String value) {
        return value == null ? "" : value.trim();
    }
}
