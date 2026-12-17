
-- =====================================================
-- ShopSphere Database
-- File: 02_add_unique_default_constraints.sql
-- Purpose: Add constraints for default addresses and
--          primary product images to an existing database.
-- MySQL version: 8.0+
--
-- IMPORTANT:
-- This migration is intended for databases that do not
-- already contain these helper columns and unique indexes.
--
-- Do not execute it against the current ShopSphere database:
-- these changes have already been applied and verified.
-- =====================================================

USE shopsphere_db;


-- =====================================================
-- STEP 1: ADD ADDRESS HELPER COLUMN
-- =====================================================

ALTER TABLE addresses
ADD COLUMN default_user_id BIGINT UNSIGNED DEFAULT NULL
AFTER is_default;


-- Populate the helper column for existing default addresses.
UPDATE addresses
SET default_user_id = CASE
    WHEN is_default = TRUE THEN user_id
    ELSE NULL
END;


-- Enforce one default address per customer.
CREATE UNIQUE INDEX uq_addresses_one_default_per_user
ON addresses (default_user_id);


-- =====================================================
-- STEP 2: ADD PRODUCT IMAGE HELPER COLUMN
-- =====================================================

ALTER TABLE product_images
ADD COLUMN primary_product_id BIGINT UNSIGNED DEFAULT NULL
AFTER is_primary;


-- Populate the helper column for existing primary images.
UPDATE product_images
SET primary_product_id = CASE
    WHEN is_primary = TRUE THEN product_id
    ELSE NULL
END;


-- Enforce one primary image per product.
CREATE UNIQUE INDEX uq_product_images_one_primary
ON product_images (primary_product_id);


-- =====================================================
-- STEP 3: CREATE THE AUTOMATIC TRIGGERS
--
-- Run 03_create_constraint_triggers.sql after this
-- migration to keep both helper columns synchronized.
-- =====================================================


-- =====================================================
-- END OF MIGRATION
-- =====================================================
