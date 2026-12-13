-- =====================================================
-- ShopSphere Database
-- File: 01_create_tables.sql
-- Purpose: Create the initial marketplace tables
-- MySQL version: 8.0+
-- =====================================================

USE shopsphere_db;

-- =====================================================
-- TABLE 1: USERS
-- Stores customer and administrator account details.
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Basic account information.
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    phone_number VARCHAR(20) DEFAULT NULL,

    -- Store password hashes, never plain-text passwords.
    password_hash VARCHAR(255) NOT NULL,

    -- Account role and status.
    role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
    account_status ENUM('active', 'suspended') NOT NULL DEFAULT 'active',

    -- Record creation and modification timestamps.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- Improve searches by account role and status.
    INDEX idx_users_role (role),
    INDEX idx_users_status (account_status)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 2: CATEGORIES
-- Organizes marketplace products into categories.
-- =====================================================

CREATE TABLE IF NOT EXISTS categories (
    category_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Category information.
    category_name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT DEFAULT NULL,

    -- Record timestamps.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 3: PRODUCTS
-- Stores marketplace product information.
-- =====================================================

CREATE TABLE IF NOT EXISTS products (
    product_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Link each product to its category.
    category_id BIGINT UNSIGNED NOT NULL,

    -- Product information.
    product_name VARCHAR(180) NOT NULL,
    description TEXT DEFAULT NULL,
    sku VARCHAR(60) NOT NULL UNIQUE,

    -- Product pricing and inventory.
    price DECIMAL(12,2) NOT NULL,
    stock_quantity INT UNSIGNED NOT NULL DEFAULT 0,

    -- Product availability.
    product_status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

    -- Record timestamps.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- Ensure product prices are positive.
    CONSTRAINT chk_products_price CHECK (price > 0),

    -- Relationship with categories.
    CONSTRAINT fk_products_category
        FOREIGN KEY (category_id)
        REFERENCES categories(category_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    -- Improve category and product searches.
    INDEX idx_products_category (category_id),
    INDEX idx_products_status (product_status)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 4: PRODUCT_IMAGES
-- Stores image references for marketplace products.
-- =====================================================

CREATE TABLE IF NOT EXISTS product_images (
    image_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Link image to its product.
    product_id BIGINT UNSIGNED NOT NULL,

    -- Image location (URL or stored file path).
    image_url VARCHAR(2048) NOT NULL,

    -- Identify the main product image.
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,

    -- Control the image display sequence.
    display_order INT UNSIGNED NOT NULL DEFAULT 0,

    -- Record creation timestamp.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Relationship with products.
    CONSTRAINT fk_product_images_product
        FOREIGN KEY (product_id)
        REFERENCES products(product_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    -- Improve product image lookup.
    INDEX idx_product_images_product (product_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 5: ADDRESSES
-- Each address belongs to a registered user.
-- =====================================================

CREATE TABLE IF NOT EXISTS addresses (
    address_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,

    recipient_name VARCHAR(120) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    address_line VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    county VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) DEFAULT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'Kenya',
    is_default BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- Link each address to its owner in the users table.
    CONSTRAINT fk_addresses_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    INDEX idx_addresses_user (user_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 6: CARTS
-- Each cart belongs to one user.
-- A unique nullable active_user_id allows one active cart
-- per user while permitting multiple historical carts.
-- =====================================================

CREATE TABLE IF NOT EXISTS carts (
    cart_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,

    cart_status ENUM('active', 'converted', 'abandoned')
        NOT NULL DEFAULT 'active',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- This is a regular nullable column, not a generated column.
    -- Backend code must set it to user_id for active carts and
    -- NULL for converted or abandoned carts.
    active_user_id BIGINT UNSIGNED DEFAULT NULL,

    -- Connect each cart to its owner.
    CONSTRAINT fk_carts_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    -- A user can have only one non-NULL active_user_id.
    UNIQUE KEY uq_carts_active_user (active_user_id),

    INDEX idx_carts_user (user_id),
    INDEX idx_carts_status (cart_status)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 7: CART_ITEMS
-- Stores products and quantities inside shopping carts.
-- =====================================================

CREATE TABLE IF NOT EXISTS cart_items (
    cart_item_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    cart_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NOT NULL,

    quantity INT UNSIGNED NOT NULL DEFAULT 1,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- Each product should appear only once per cart.
    CONSTRAINT uq_cart_product
        UNIQUE (cart_id, product_id),

    -- Quantity must be greater than zero.
    CONSTRAINT chk_cart_item_quantity
        CHECK (quantity > 0),

    -- Connect the item to its shopping cart.
    CONSTRAINT fk_cart_items_cart
        FOREIGN KEY (cart_id)
        REFERENCES carts(cart_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    -- Connect the item to an existing product.
    CONSTRAINT fk_cart_items_product
        FOREIGN KEY (product_id)
        REFERENCES products(product_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    INDEX idx_cart_items_product (product_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 8: ORDERS
-- Stores customer purchases and order information.
-- =====================================================

CREATE TABLE IF NOT EXISTS orders (
    order_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    address_id BIGINT UNSIGNED DEFAULT NULL,

    order_number VARCHAR(40) NOT NULL UNIQUE,

    order_status ENUM(
        'pending',
        'confirmed',
        'processing',
        'shipped',
        'delivered',
        'cancelled'
    ) NOT NULL DEFAULT 'pending',

    subtotal DECIMAL(12,2) NOT NULL,
    delivery_fee DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(12,2) NOT NULL,

    currency CHAR(3) NOT NULL DEFAULT 'KES',
    order_notes TEXT DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- Validate monetary amounts.
    CONSTRAINT chk_orders_subtotal CHECK (subtotal >= 0),
    CONSTRAINT chk_orders_delivery_fee CHECK (delivery_fee >= 0),
    CONSTRAINT chk_orders_total CHECK (total_amount >= 0),

    -- Connect each order to its customer.
    CONSTRAINT fk_orders_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    -- Preserve orders if an address is deleted.
    CONSTRAINT fk_orders_address
        FOREIGN KEY (address_id)
        REFERENCES addresses(address_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,

    INDEX idx_orders_user (user_id),
    INDEX idx_orders_status (order_status),
    INDEX idx_orders_created (created_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 9: ORDER_ITEMS
-- Stores individual products belonging to each order.
-- Product name and price are snapshots from purchase time.
-- =====================================================

CREATE TABLE IF NOT EXISTS order_items (
    order_item_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NOT NULL,

    product_name VARCHAR(180) NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    unit_price DECIMAL(12,2) NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Validate quantity and prices.
    CONSTRAINT chk_order_item_quantity CHECK (quantity > 0),
    CONSTRAINT chk_order_item_price CHECK (unit_price >= 0),
    CONSTRAINT chk_order_item_subtotal CHECK (subtotal >= 0),

    -- Connect each item to its order.
    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id)
        REFERENCES orders(order_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    -- Preserve order history if a product is deleted.
    CONSTRAINT fk_order_items_product
        FOREIGN KEY (product_id)
        REFERENCES products(product_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    INDEX idx_order_items_product (product_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 10: PAYMENTS
-- Stores payment attempts and their transaction details.
-- Initially supports simulated payments; provider
-- integrations will be implemented separately.
-- =====================================================

CREATE TABLE IF NOT EXISTS payments (
    payment_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT UNSIGNED NOT NULL,

    payment_reference VARCHAR(100) NOT NULL UNIQUE,

    payment_method ENUM(
        'simulated',
        'mpesa',
        'card'
    ) NOT NULL DEFAULT 'simulated',

    payment_status ENUM(
        'pending',
        'successful',
        'failed',
        'refunded'
    ) NOT NULL DEFAULT 'pending',

    amount DECIMAL(12,2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'KES',

    transaction_reference VARCHAR(150) DEFAULT NULL,
    payment_notes TEXT DEFAULT NULL,

    paid_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- Payment amount must be positive.
    CONSTRAINT chk_payments_amount CHECK (amount > 0),

    -- Connect each payment to its order.
    CONSTRAINT fk_payments_order
        FOREIGN KEY (order_id)
        REFERENCES orders(order_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    INDEX idx_payments_order (order_id),
    INDEX idx_payments_status (payment_status),
    INDEX idx_payments_method (payment_method)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 11: REVIEWS
-- Stores customer ratings and feedback on products.
-- =====================================================

CREATE TABLE IF NOT EXISTS reviews (
    review_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NOT NULL,
    order_id BIGINT UNSIGNED DEFAULT NULL,

    rating TINYINT UNSIGNED NOT NULL,
    review_title VARCHAR(150) DEFAULT NULL,
    review_comment TEXT DEFAULT NULL,

    review_status ENUM(
        'pending',
        'approved',
        'rejected'
    ) NOT NULL DEFAULT 'pending',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- Ratings must be between 1 and 5.
    CONSTRAINT chk_reviews_rating
        CHECK (rating BETWEEN 1 AND 5),

    -- A customer can review a product only once.
    CONSTRAINT uq_user_product_review
        UNIQUE (user_id, product_id),

    -- Connect review to its customer.
    CONSTRAINT fk_reviews_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    -- Connect review to its product.
    CONSTRAINT fk_reviews_product
        FOREIGN KEY (product_id)
        REFERENCES products(product_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    -- Optionally associate the review with an order.
    CONSTRAINT fk_reviews_order
        FOREIGN KEY (order_id)
        REFERENCES orders(order_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,

    INDEX idx_reviews_product (product_id),
    INDEX idx_reviews_user (user_id),
    INDEX idx_reviews_status (review_status)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- END OF INITIAL SHOPSPHERE DATABASE SCHEMA
-- 11 tables are defined above.
-- =====================================================
