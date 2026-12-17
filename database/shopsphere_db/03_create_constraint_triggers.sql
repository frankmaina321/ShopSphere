
-- =====================================================
-- ShopSphere Database
-- File: 03_create_constraint_triggers.sql
-- Purpose: Maintain unique default addresses and
--          primary product images automatically.
-- MySQL version: 8.0+
-- =====================================================

USE shopsphere_db;

-- =====================================================
-- TRIGGER 1: ADDRESS BEFORE INSERT
-- Automatically maintains default_user_id when a new
-- customer address is inserted.
-- =====================================================

DELIMITER //

CREATE TRIGGER trg_addresses_before_insert
BEFORE INSERT ON addresses
FOR EACH ROW
BEGIN
    -- Store the owner's ID only when this is the default.
    -- Otherwise, NULL allows additional non-default addresses.
    SET NEW.default_user_id = CASE
        WHEN NEW.is_default = TRUE THEN NEW.user_id
        ELSE NULL
    END;
END//


-- =====================================================
-- TRIGGER 2: ADDRESS BEFORE UPDATE
-- Keeps default_user_id synchronized whenever an address
-- or its default status is changed.
-- =====================================================

CREATE TRIGGER trg_addresses_before_update
BEFORE UPDATE ON addresses
FOR EACH ROW
BEGIN
    -- Recalculate the helper column using the updated values.
    SET NEW.default_user_id = CASE
        WHEN NEW.is_default = TRUE THEN NEW.user_id
        ELSE NULL
    END;
END//


-- =====================================================
-- TRIGGER 3: PRODUCT IMAGE BEFORE INSERT
-- Automatically maintains primary_product_id when a new
-- product image is inserted.
-- =====================================================

CREATE TRIGGER trg_product_images_before_insert
BEFORE INSERT ON product_images
FOR EACH ROW
BEGIN
    -- Store the product ID only when this is the primary image.
    -- Otherwise, NULL permits additional non-primary images.
    SET NEW.primary_product_id = CASE
        WHEN NEW.is_primary = TRUE THEN NEW.product_id
        ELSE NULL
    END;
END//


-- =====================================================
-- TRIGGER 4: PRODUCT IMAGE BEFORE UPDATE
-- Keeps primary_product_id synchronized whenever an image
-- or its primary status is changed.
-- =====================================================

CREATE TRIGGER trg_product_images_before_update
BEFORE UPDATE ON product_images
FOR EACH ROW
BEGIN
    -- Recalculate the helper column using the updated values.
    SET NEW.primary_product_id = CASE
        WHEN NEW.is_primary = TRUE THEN NEW.product_id
        ELSE NULL
    END;
END//


DELIMITER ;

-- =====================================================
-- END OF TRIGGER DEFINITIONS
-- Four triggers maintain the two unique constraints.
-- =====================================================
