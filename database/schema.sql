-- =============================================================================
-- E-Commerce Product Catalogue and Order Administration System
-- Canonical MySQL 8.4 Schema (matches Spring Boot 4.0.10 / Hibernate 7.2 JPA entities)
-- =============================================================================
-- Notes:
--   - Compatible with MySQL 8.4 LTS and Hibernate spring.jpa.hibernate.ddl-auto=validate.
--   - Monetary columns use DECIMAL(12, 2); UTC timestamps use DATETIME(6); booleans use BIT(1).
--   - Tax rate is configured in backend application.properties (app.tax-rate=0.00 default).
--   - Stock is deducted immediately when an order is created in PENDING status and restored
--     exactly once when transitioned to CANCELLED.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS ecommerce_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE ecommerce_db;

-- -----------------------------------------------------------------------------
-- 1. categories  (Entity: com.ecommerce.entity.Category)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    category_id   BIGINT       NOT NULL AUTO_INCREMENT,
    category_name VARCHAR(120) NOT NULL,
    description   VARCHAR(500) NULL,
    active        BIT(1)       NOT NULL DEFAULT b'1',
    PRIMARY KEY (category_id),
    CONSTRAINT uk_categories_name UNIQUE (category_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. customers  (Entity: com.ecommerce.entity.Customer)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
    customer_id   BIGINT       NOT NULL AUTO_INCREMENT,
    customer_name VARCHAR(150) NOT NULL,
    email         VARCHAR(180) NOT NULL,
    phone         VARCHAR(30)  NOT NULL,
    address       VARCHAR(500) NOT NULL,
    PRIMARY KEY (customer_id),
    CONSTRAINT uk_customers_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. products  (Entity: com.ecommerce.entity.Product)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
    product_id     BIGINT         NOT NULL AUTO_INCREMENT,
    product_name   VARCHAR(150)   NOT NULL,
    sku            VARCHAR(64)    NOT NULL,
    category_id    BIGINT         NOT NULL,
    unit_price     DECIMAL(12, 2) NOT NULL,
    stock_quantity INT            NOT NULL,
    active         BIT(1)         NOT NULL DEFAULT b'1',
    PRIMARY KEY (product_id),
    CONSTRAINT uk_products_sku UNIQUE (sku),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id)
        REFERENCES categories (category_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT chk_products_unit_price_non_negative CHECK (unit_price >= 0.00),
    CONSTRAINT chk_products_stock_non_negative CHECK (stock_quantity >= 0),
    INDEX idx_products_category_id (category_id),
    INDEX idx_products_active_stock (active, stock_quantity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. sales_orders  (Entity: com.ecommerce.entity.SalesOrder)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sales_orders (
    order_id    BIGINT         NOT NULL AUTO_INCREMENT,
    customer_id BIGINT         NOT NULL,
    order_date  DATETIME(6)    NOT NULL,
    status      VARCHAR(30)    NOT NULL,
    notes       VARCHAR(500)   NULL,
    subtotal    DECIMAL(12, 2) NOT NULL,
    tax_amount  DECIMAL(12, 2) NOT NULL,
    grand_total DECIMAL(12, 2) NOT NULL,
    PRIMARY KEY (order_id),
    CONSTRAINT fk_sales_orders_customer FOREIGN KEY (customer_id)
        REFERENCES customers (customer_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT chk_sales_orders_status CHECK (
        status IN ('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED')
    ),
    CONSTRAINT chk_sales_orders_subtotal_non_negative CHECK (subtotal >= 0.00),
    CONSTRAINT chk_sales_orders_tax_non_negative CHECK (tax_amount >= 0.00),
    CONSTRAINT chk_sales_orders_grand_total_non_negative CHECK (grand_total >= 0.00),
    INDEX idx_sales_orders_customer_id (customer_id),
    INDEX idx_sales_orders_status (status),
    INDEX idx_sales_orders_order_date (order_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. order_items  (Entity: com.ecommerce.entity.OrderItem)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_items (
    order_item_id BIGINT         NOT NULL AUTO_INCREMENT,
    order_id      BIGINT         NOT NULL,
    product_id    BIGINT         NOT NULL,
    quantity      INT            NOT NULL,
    unit_price    DECIMAL(12, 2) NOT NULL,
    line_total    DECIMAL(12, 2) NOT NULL,
    PRIMARY KEY (order_item_id),
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
        REFERENCES sales_orders (order_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id)
        REFERENCES products (product_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT chk_order_items_quantity_positive CHECK (quantity >= 1),
    CONSTRAINT chk_order_items_unit_price_non_negative CHECK (unit_price >= 0.00),
    CONSTRAINT chk_order_items_line_total_non_negative CHECK (line_total >= 0.00),
    INDEX idx_order_items_order_id (order_id),
    INDEX idx_order_items_product_id (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. order_status_history  (Entity: com.ecommerce.entity.OrderStatusHistory)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_status_history (
    history_id      BIGINT       NOT NULL AUTO_INCREMENT,
    order_id        BIGINT       NOT NULL,
    previous_status VARCHAR(30)  NULL,
    status          VARCHAR(30)  NOT NULL,
    changed_at      DATETIME(6)  NOT NULL,
    remarks         VARCHAR(500) NULL,
    PRIMARY KEY (history_id),
    CONSTRAINT fk_order_status_history_order FOREIGN KEY (order_id)
        REFERENCES sales_orders (order_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT chk_order_status_history_prev_status CHECK (
        previous_status IS NULL OR previous_status IN (
            'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'
        )
    ),
    CONSTRAINT chk_order_status_history_status CHECK (
        status IN ('PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED')
    ),
    INDEX idx_order_status_history_order_id (order_id),
    INDEX idx_order_status_history_changed_at (changed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
