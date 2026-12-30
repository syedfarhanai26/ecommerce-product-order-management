# Database Setup — MySQL 8.4 LTS (`ecommerce_db`)

Canonical relational schema and sample development data for the **E-Commerce Product Catalogue and Order Administration System**, designed to match the Spring Boot `4.0.10` / Hibernate `7.2.x` JPA entities under `backend/src/main/java/com/ecommerce/entity/`.

---

## 1. Files

| File | Purpose |
| :--- | :--- |
| [`schema.sql`](schema.sql) | Creates `ecommerce_db` (`utf8mb4` / `utf8mb4_unicode_ci`) and all 6 InnoDB tables (`categories`, `customers`, `products`, `sales_orders`, `order_items`, `order_status_history`), primary keys, foreign keys, unique constraints, indexes, and MySQL 8.4 `CHECK` constraints |
| [`seed.sql`](seed.sql) | Idempotently inserts 5 categories, 5 customers, 10 products, 3 sample orders (`PENDING`, `CONFIRMED`, `CANCELLED`), 5 order items, and 5 chronological order status history records |

---

## 2. Tables & Relationships

```text
categories (1) ────────< (N) products
customers (1)  ────────< (N) sales_orders
sales_orders (1) ──────< (N) order_items
products (1)   ────────< (N) order_items
sales_orders (1) ──────< (N) order_status_history
```

### Column & Constraint Highlights
- **Monetary columns:** `DECIMAL(12, 2)` (`unit_price`, `line_total`, `subtotal`, `tax_amount`, `grand_total`) with non-negative `CHECK` constraints.
- **Timestamps:** `DATETIME(6)` in UTC (`order_date`, `changed_at`).
- **Booleans:** `BIT(1)` (`categories.active`, `products.active`), matching Hibernate's `MySQLDialect` mapping so `spring.jpa.hibernate.ddl-auto=validate` passes cleanly.
- **Unique keys:** `uk_categories_name`, `uk_customers_email`, `uk_products_sku`.
- **Foreign keys & historical integrity:**
  - `fk_products_category` (`ON DELETE RESTRICT`)
  - `fk_sales_orders_customer` (`ON DELETE RESTRICT`)
  - `fk_order_items_product` (`ON DELETE RESTRICT`)
  - `fk_order_items_order` (`ON DELETE CASCADE`)
  - `fk_order_status_history_order` (`ON DELETE CASCADE`)

---

## 3. Running on Windows (MySQL Community Server 8.4)

1. Confirm the `MySQL84` Windows service is running (port `3306`):
   ```powershell
   Get-Service MySQL84
   ```
2. Run `schema.sql` and `seed.sql` using the MySQL CLI (enter your MySQL password interactively when prompted — never commit passwords):
   ```powershell
   & "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root -p -e "SOURCE database/schema.sql; SOURCE database/seed.sql;"
   ```
   *(Or open `database/schema.sql` followed by `database/seed.sql` in MySQL Workbench and execute both.)*
3. Create a dedicated local application user (recommended) or configure your local gitignored `backend/src/main/resources/application-local.properties`:
   ```sql
   CREATE USER IF NOT EXISTS 'ecommerce_app'@'localhost' IDENTIFIED BY '<your-local-password>';
   GRANT SELECT, INSERT, UPDATE, DELETE ON ecommerce_db.* TO 'ecommerce_app'@'localhost';
   FLUSH PRIVILEGES;
   ```
4. Verify tables and row counts:
   ```sql
   USE ecommerce_db;
   SHOW TABLES;
   SELECT COUNT(*) AS categories_count FROM categories;
   SELECT COUNT(*) AS products_count FROM products;
   SELECT COUNT(*) AS customers_count FROM customers;
   SELECT COUNT(*) AS orders_count FROM sales_orders;
   ```

---

## 4. Seed Data Assumptions

- `app.tax-rate=0.00` (`tax_amount = 0.00`, `grand_total = subtotal`).
- Product `stock_quantity` values already reflect immediate deduction for the seeded `PENDING` and `CONFIRMED` orders, and stock restoration for the seeded `CANCELLED` order.
- Re-running `seed.sql` is idempotent (`INSERT IGNORE` on unique keys and `NOT EXISTS` guards on seeded order notes).
