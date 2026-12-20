-- =============================================================================
-- E-Commerce Product Catalogue and Order Administration System
-- Sample Development Seed Data (MySQL 8.4 compatible, idempotent)
-- =============================================================================
-- Prerequisites:
--   - Run database/schema.sql first.
-- Notes:
--   - Uses fictional .example email addresses and placeholder phone numbers.
--   - Reflects default backend config app.tax-rate=0.00 (tax_amount = 0.00,
--     grand_total = subtotal).
--   - Product stock_quantity values already reflect immediate stock deduction
--     for the seeded PENDING and CONFIRMED orders, and restored stock for the
--     seeded CANCELLED order:
--       * AC-3001: 47 initial - 2 (PENDING order)   = 45 remaining
--       * AC-3002: 23 initial - 1 (PENDING order)   = 22 remaining
--       * OF-2001: 10 initial - 2 (CONFIRMED order) =  8 remaining (low stock)
--       * EL-1002:  7 initial - 1 (CONFIRMED order) =  6 remaining (low stock)
--       * NW-4001: 18 initial - 2 + 2 (CANCELLED)   = 18 remaining
-- =============================================================================

USE ecommerce_db;

-- -----------------------------------------------------------------------------
-- 1. Categories (4 active, 1 inactive)
-- -----------------------------------------------------------------------------
INSERT IGNORE INTO categories (category_name, description, active) VALUES
    ('Electronics', 'Displays, docking stations, and desktop hardware', b'1'),
    ('Office Furniture', 'Ergonomic seating and adjustable workspace furniture', b'1'),
    ('Computer Accessories', 'Input devices, laptop sleeves, and daily peripherals', b'1'),
    ('Networking', 'Switches, routers, and office connectivity hardware', b'1'),
    ('Legacy Cables', 'Discontinued adapter and display cable lines', b'0');

-- -----------------------------------------------------------------------------
-- 2. Customers (emails normalized lowercase to match CustomerService)
-- -----------------------------------------------------------------------------
INSERT IGNORE INTO customers (customer_name, email, phone, address) VALUES
    ('Asha Retailers', 'orders@asharetailers.example', '+91-9000000101', '42 MG Road, Bengaluru, Karnataka 560001'),
    ('Deccan Office Supplies', 'procurement@deccanoffice.example', '+91-9000000102', '18 Residency Road, Bengaluru, Karnataka 560025'),
    ('Malabar Tech Mart', 'buying@malabartech.example', '+91-9000000103', '74 Marine Drive, Kochi, Kerala 682031'),
    ('Vindhya Traders', 'desk@vindhyatraders.example', '+91-9000000104', '115 Civil Lines, Nagpur, Maharashtra 440001'),
    ('Kaveri Workspace Solutions', 'ops@kaveriworkspace.example', '+91-9000000105', '9 Sayyaji Rao Road, Mysuru, Karnataka 570001');

-- -----------------------------------------------------------------------------
-- 3. Products (SKUs normalized uppercase to match ProductService; 4 active low-stock <= 10)
-- -----------------------------------------------------------------------------
INSERT IGNORE INTO products (product_name, sku, category_id, unit_price, stock_quantity, active)
SELECT '27-inch IPS Monitor', 'EL-1001', c.category_id, 18500.00, 14, b'1'
FROM categories c WHERE c.category_name = 'Electronics';

INSERT IGNORE INTO products (product_name, sku, category_id, unit_price, stock_quantity, active)
SELECT 'USB-C Docking Station', 'EL-1002', c.category_id, 6499.00, 6, b'1'
FROM categories c WHERE c.category_name = 'Electronics';

INSERT IGNORE INTO products (product_name, sku, category_id, unit_price, stock_quantity, active)
SELECT 'Ergonomic Mesh Chair', 'OF-2001', c.category_id, 12999.00, 8, b'1'
FROM categories c WHERE c.category_name = 'Office Furniture';

INSERT IGNORE INTO products (product_name, sku, category_id, unit_price, stock_quantity, active)
SELECT 'Standing Desk Frame', 'OF-2002', c.category_id, 24500.00, 12, b'1'
FROM categories c WHERE c.category_name = 'Office Furniture';

INSERT IGNORE INTO products (product_name, sku, category_id, unit_price, stock_quantity, active)
SELECT 'Wireless Optical Mouse', 'AC-3001', c.category_id, 1299.00, 45, b'1'
FROM categories c WHERE c.category_name = 'Computer Accessories';

INSERT IGNORE INTO products (product_name, sku, category_id, unit_price, stock_quantity, active)
SELECT 'Mechanical Keyboard', 'AC-3002', c.category_id, 4299.00, 22, b'1'
FROM categories c WHERE c.category_name = 'Computer Accessories';

INSERT IGNORE INTO products (product_name, sku, category_id, unit_price, stock_quantity, active)
SELECT 'Laptop Sleeve 15-inch', 'AC-3003', c.category_id, 899.00, 5, b'1'
FROM categories c WHERE c.category_name = 'Computer Accessories';

INSERT IGNORE INTO products (product_name, sku, category_id, unit_price, stock_quantity, active)
SELECT 'Gigabit 8-Port Switch', 'NW-4001', c.category_id, 2499.00, 18, b'1'
FROM categories c WHERE c.category_name = 'Networking';

INSERT IGNORE INTO products (product_name, sku, category_id, unit_price, stock_quantity, active)
SELECT 'Dual-Band Wi-Fi 6 Router', 'NW-4002', c.category_id, 5799.00, 9, b'1'
FROM categories c WHERE c.category_name = 'Networking';

INSERT IGNORE INTO products (product_name, sku, category_id, unit_price, stock_quantity, active)
SELECT 'VGA Adapter Cable', 'LC-5001', c.category_id, 299.00, 0, b'0'
FROM categories c WHERE c.category_name = 'Legacy Cables';

-- -----------------------------------------------------------------------------
-- 4. Sample Sales Orders (idempotent via unique seed notes marker; tax = 0.00)
-- -----------------------------------------------------------------------------
INSERT INTO sales_orders (customer_id, order_date, status, notes, subtotal, tax_amount, grand_total)
SELECT c.customer_id, '2026-12-18 09:30:00.000000', 'PENDING', 'SEED-ORDER-001: Priority desk peripherals', 6897.00, 0.00, 6897.00
FROM customers c
WHERE c.email = 'orders@asharetailers.example'
  AND NOT EXISTS (SELECT 1 FROM sales_orders o WHERE o.notes = 'SEED-ORDER-001: Priority desk peripherals');

INSERT INTO sales_orders (customer_id, order_date, status, notes, subtotal, tax_amount, grand_total)
SELECT c.customer_id, '2026-12-19 11:15:00.000000', 'CONFIRMED', 'SEED-ORDER-002: Branch workstation setup', 32497.00, 0.00, 32497.00
FROM customers c
WHERE c.email = 'procurement@deccanoffice.example'
  AND NOT EXISTS (SELECT 1 FROM sales_orders o WHERE o.notes = 'SEED-ORDER-002: Branch workstation setup');

INSERT INTO sales_orders (customer_id, order_date, status, notes, subtotal, tax_amount, grand_total)
SELECT c.customer_id, '2026-12-19 14:45:00.000000', 'CANCELLED', 'SEED-ORDER-003: Cancelled networking restock', 4998.00, 0.00, 4998.00
FROM customers c
WHERE c.email = 'buying@malabartech.example'
  AND NOT EXISTS (SELECT 1 FROM sales_orders o WHERE o.notes = 'SEED-ORDER-003: Cancelled networking restock');

-- -----------------------------------------------------------------------------
-- 5. Sample Order Items (price snapshots match seeded Product.unit_price)
-- -----------------------------------------------------------------------------
INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
SELECT o.order_id, p.product_id, 2, 1299.00, 2598.00
FROM sales_orders o
JOIN products p ON p.sku = 'AC-3001'
WHERE o.notes = 'SEED-ORDER-001: Priority desk peripherals'
  AND NOT EXISTS (
      SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id AND oi.product_id = p.product_id
  );

INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
SELECT o.order_id, p.product_id, 1, 4299.00, 4299.00
FROM sales_orders o
JOIN products p ON p.sku = 'AC-3002'
WHERE o.notes = 'SEED-ORDER-001: Priority desk peripherals'
  AND NOT EXISTS (
      SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id AND oi.product_id = p.product_id
  );

INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
SELECT o.order_id, p.product_id, 2, 12999.00, 25998.00
FROM sales_orders o
JOIN products p ON p.sku = 'OF-2001'
WHERE o.notes = 'SEED-ORDER-002: Branch workstation setup'
  AND NOT EXISTS (
      SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id AND oi.product_id = p.product_id
  );

INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
SELECT o.order_id, p.product_id, 1, 6499.00, 6499.00
FROM sales_orders o
JOIN products p ON p.sku = 'EL-1002'
WHERE o.notes = 'SEED-ORDER-002: Branch workstation setup'
  AND NOT EXISTS (
      SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id AND oi.product_id = p.product_id
  );

INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
SELECT o.order_id, p.product_id, 2, 2499.00, 4998.00
FROM sales_orders o
JOIN products p ON p.sku = 'NW-4001'
WHERE o.notes = 'SEED-ORDER-003: Cancelled networking restock'
  AND NOT EXISTS (
      SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id AND oi.product_id = p.product_id
  );

-- -----------------------------------------------------------------------------
-- 6. Sample Order Status History (chronological UTC audit trail)
-- -----------------------------------------------------------------------------
INSERT INTO order_status_history (order_id, previous_status, status, changed_at, remarks)
SELECT o.order_id, NULL, 'PENDING', '2026-12-18 09:30:00.000000', 'SEED-ORDER-001: Priority desk peripherals'
FROM sales_orders o
WHERE o.notes = 'SEED-ORDER-001: Priority desk peripherals'
  AND NOT EXISTS (
      SELECT 1 FROM order_status_history h WHERE h.order_id = o.order_id AND h.status = 'PENDING'
  );

INSERT INTO order_status_history (order_id, previous_status, status, changed_at, remarks)
SELECT o.order_id, NULL, 'PENDING', '2026-12-19 11:15:00.000000', 'SEED-ORDER-002: Branch workstation setup'
FROM sales_orders o
WHERE o.notes = 'SEED-ORDER-002: Branch workstation setup'
  AND NOT EXISTS (
      SELECT 1 FROM order_status_history h WHERE h.order_id = o.order_id AND h.status = 'PENDING'
  );

INSERT INTO order_status_history (order_id, previous_status, status, changed_at, remarks)
SELECT o.order_id, 'PENDING', 'CONFIRMED', '2026-12-19 12:00:00.000000', 'Stock reserved and verified by operations staff'
FROM sales_orders o
WHERE o.notes = 'SEED-ORDER-002: Branch workstation setup'
  AND NOT EXISTS (
      SELECT 1 FROM order_status_history h WHERE h.order_id = o.order_id AND h.status = 'CONFIRMED'
  );

INSERT INTO order_status_history (order_id, previous_status, status, changed_at, remarks)
SELECT o.order_id, NULL, 'PENDING', '2026-12-19 14:45:00.000000', 'SEED-ORDER-003: Cancelled networking restock'
FROM sales_orders o
WHERE o.notes = 'SEED-ORDER-003: Cancelled networking restock'
  AND NOT EXISTS (
      SELECT 1 FROM order_status_history h WHERE h.order_id = o.order_id AND h.status = 'PENDING'
  );

INSERT INTO order_status_history (order_id, previous_status, status, changed_at, remarks)
SELECT o.order_id, 'PENDING', 'CANCELLED', '2026-12-19 15:20:00.000000', 'Order cancelled; reserved stock restored'
FROM sales_orders o
WHERE o.notes = 'SEED-ORDER-003: Cancelled networking restock'
  AND NOT EXISTS (
      SELECT 1 FROM order_status_history h WHERE h.order_id = o.order_id AND h.status = 'CANCELLED'
  );
