
-- =====================================================
-- ShopSphere Database
-- File: 01_create_tables.sql
-- Purpose: Create the initial marketplace database tables.
-- MySQL version: 8.0+
-- Database: shopsphere_db
--
-- IMPORTANT:
-- This file creates the initial database structure.
-- Do not execute it again against an existing production
-- database merely to apply later schema changes.
--
-- The helper columns in addresses and product_images are
-- maintained automatically by database triggers.
-- See the later trigger migration file for their definitions.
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
    -- Customers use the customer role by default.
    -- Administrator accounts must be assigned the admin role.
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

    -- Record creation and modification timestamps.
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
    product_status ENUM('active', 'inactive')
        NOT NULL DEFAULT 'active',

    -- Record creation and modification timestamps.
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
-- Each product can have multiple images but only one
-- primary image.
-- =====================================================

CREATE TABLE IF NOT EXISTS product_images (
    image_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Link each image to its product.
    product_id BIGINT UNSIGNED NOT NULL,

    -- Image location (URL or stored file path).
    image_url VARCHAR(2048) NOT NULL,

    -- Identifies the main image displayed for a product.
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,

    -- Helper column maintained by database triggers.
    -- When is_primary is TRUE, the trigger stores product_id.
    -- Otherwise, the trigger sets this column to NULL.
    -- This allows the unique index below to enforce one
    -- primary image per product.
    primary_product_id BIGINT UNSIGNED DEFAULT NULL,

    -- Control the order in which product images are displayed.
    display_order INT UNSIGNED NOT NULL DEFAULT 0,

    -- Record image creation time.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Relationship with products.
    CONSTRAINT fk_product_images_product
        FOREIGN KEY (product_id)
        REFERENCES products(product_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    -- Allow only one primary image per product.
    -- Multiple NULL values are permitted by MySQL.
    UNIQUE KEY uq_product_images_one_primary (
        primary_product_id
    ),

    -- Improve product image lookup.
    INDEX idx_product_images_product (product_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 5: ADDRESSES
-- Stores customer delivery addresses.
-- Each address belongs to one registered user.
-- A customer can have multiple addresses but only one
-- default address.
-- =====================================================

CREATE TABLE IF NOT EXISTS addresses (
    address_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Identify the owner of this address.
    user_id BIGINT UNSIGNED NOT NULL,

    -- Delivery recipient information.
    recipient_name VARCHAR(120) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,

    -- Physical delivery address.
    address_line VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    county VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) DEFAULT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'Kenya',

    -- Indicates whether this is the user's default address.
    is_default BOOLEAN NOT NULL DEFAULT FALSE,

    -- Helper column maintained automatically by database triggers.
    -- When is_default is TRUE, the trigger stores user_id.
    -- Otherwise, the trigger sets this column to NULL.
    -- The unique index below ensures one default address
    -- per customer.
    default_user_id BIGINT UNSIGNED DEFAULT NULL,

    -- Record creation and modification timestamps.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- Link each address to its owner in the users table.
    CONSTRAINT fk_addresses_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    -- Allow only one default address per customer.
    -- Multiple NULL values are permitted by MySQL.
    UNIQUE KEY uq_addresses_one_default_per_user (
        default_user_id
    ),

    -- Improve searches for addresses belonging to a user.
    INDEX idx_addresses_user (user_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 6: CARTS
-- Each shopping cart belongs to one registered user.
--
-- A unique nullable active_user_id allows only one
-- active cart per user while permitting multiple
-- historical carts.
-- =====================================================

CREATE TABLE IF NOT EXISTS carts (
    cart_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Identify the cart owner.
    user_id BIGINT UNSIGNED NOT NULL,

    -- Track the lifecycle of a shopping cart.
    cart_status ENUM('active', 'converted', 'abandoned')
        NOT NULL DEFAULT 'active',

    -- Record creation and modification timestamps.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    -- Helper column managed by backend cart operations.
    -- Set to user_id for active carts.
    -- Set to NULL for converted or abandoned carts.
    active_user_id BIGINT UNSIGNED DEFAULT NULL,

    -- Connect each cart to its owner.
    CONSTRAINT fk_carts_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    -- A user can have only one non-NULL active_user_id.
    UNIQUE KEY uq_carts_active_user (active_user_id),

    -- Improve cart searches by owner and status.
    INDEX idx_carts_user (user_id),
    INDEX idx_carts_status (cart_status)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 7: CART_ITEMS
-- Stores products and quantities inside shopping carts.
-- Each product can appear only once in a particular cart.
-- =====================================================

CREATE TABLE IF NOT EXISTS cart_items (
    cart_item_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Identify the cart and product.
    cart_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NOT NULL,

    -- Quantity selected by the customer.
    quantity INT UNSIGNED NOT NULL DEFAULT 1,

    -- Record when the item was added or modified.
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

    -- Improve product searches across shopping carts.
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

    -- Identify the customer and delivery address.
    user_id BIGINT UNSIGNED NOT NULL,
    address_id BIGINT UNSIGNED DEFAULT NULL,

    -- Unique reference generated for every order.
    order_number VARCHAR(40) NOT NULL UNIQUE,

    -- Track the order fulfilment lifecycle.
    order_status ENUM(
        'pending',
        'confirmed',
        'processing',
        'shipped',
        'delivered',
        'cancelled'
    ) NOT NULL DEFAULT 'pending',

    -- Store order financial information.
    subtotal DECIMAL(12,2) NOT NULL,
    delivery_fee DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(12,2) NOT NULL,

    -- Currency and optional customer instructions.
    currency CHAR(3) NOT NULL DEFAULT 'KES',
    order_notes TEXT DEFAULT NULL,

    -- Record creation and modification timestamps.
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

    -- Improve order searches.
    INDEX idx_orders_user (user_id),
    INDEX idx_orders_status (order_status),
    INDEX idx_orders_created (created_at)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 9: ORDER_ITEMS
-- Stores individual products belonging to each order.
--
-- Product name and price are snapshots from purchase time.
-- This preserves historical order information even when
-- product details change later.
-- =====================================================

CREATE TABLE IF NOT EXISTS order_items (
    order_item_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Identify the order and purchased product.
    order_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NOT NULL,

    -- Purchase-time product information.
    product_name VARCHAR(180) NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    unit_price DECIMAL(12,2) NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,

    -- Record when the order item was created.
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

    -- Improve product searches across order items.
    INDEX idx_order_items_product (product_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 10: PAYMENTS
-- Stores payment attempts and transaction details.
--
-- Initially supports simulated payments.
-- M-Pesa and card integrations will be implemented
-- separately through payment provider integrations.
-- =====================================================

CREATE TABLE IF NOT EXISTS payments (
    payment_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Identify the order associated with this payment.
    order_id BIGINT UNSIGNED NOT NULL,

    -- Unique reference generated for each payment attempt.
    payment_reference VARCHAR(100) NOT NULL UNIQUE,

    -- Supported payment methods.
    payment_method ENUM(
        'simulated',
        'mpesa',
        'card'
    ) NOT NULL DEFAULT 'simulated',

    -- Track the payment lifecycle.
    payment_status ENUM(
        'pending',
        'successful',
        'failed',
        'refunded'
    ) NOT NULL DEFAULT 'pending',

    -- Payment amount and currency.
    amount DECIMAL(12,2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'KES',

    -- Optional provider transaction information.
    transaction_reference VARCHAR(150) DEFAULT NULL,
    payment_notes TEXT DEFAULT NULL,

    -- Payment and record timestamps.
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

    -- Improve payment searches.
    INDEX idx_payments_order (order_id),
    INDEX idx_payments_status (payment_status),
    INDEX idx_payments_method (payment_method)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- TABLE 11: REVIEWS
-- Stores customer ratings and feedback on products.
-- A customer can review a particular product only once.
-- =====================================================

CREATE TABLE IF NOT EXISTS reviews (
    review_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    -- Identify the reviewer and reviewed product.
    user_id BIGINT UNSIGNED NOT NULL,
    product_id BIGINT UNSIGNED NOT NULL,
    order_id BIGINT UNSIGNED DEFAULT NULL,

    -- Customer rating and written feedback.
    rating TINYINT UNSIGNED NOT NULL,
    review_title VARCHAR(150) DEFAULT NULL,
    review_comment TEXT DEFAULT NULL,

    -- Review moderation status.
    review_status ENUM(
        'pending',
        'approved',
        'rejected'
    ) NOT NULL DEFAULT 'pending',

    -- Record creation and modification timestamps.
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

    -- Improve review searches.
    INDEX idx_reviews_product (product_id),
    INDEX idx_reviews_user (user_id),
    INDEX idx_reviews_status (review_status)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;


-- =====================================================
-- END OF INITIAL SHOPSPHERE DATABASE SCHEMA
--
-- 11 tables are defined above.
--
-- IMPORTANT DATABASE RULES:
-- 1. Each customer can have only one default address.
-- 2. Each product can have only one primary image.
-- 3. Database triggers maintain the helper columns
--    default_user_id and primary_product_id.
-- 4. Unique indexes enforce both rules.
-- 5. The active_user_id cart helper column is maintained
--    by backend cart operations.
--
-- See the subsequent SQL migration files for the
-- additional trigger definitions and existing-database
-- migration instructions.
-- =====================================================
