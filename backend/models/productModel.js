
import db from '../config/db.js';

// Shared query: retrieve product details and all associated images.
const productSelect = `
    SELECT
        p.product_id,
        p.category_id,
        c.category_name,
        p.product_name,
        p.description,
        p.sku,
        p.price,
        p.stock_quantity,
        p.product_status,
        p.created_at,
        p.updated_at,
        (
            SELECT pi.image_url
            FROM product_images pi
            WHERE pi.product_id = p.product_id
            ORDER BY pi.is_primary DESC, pi.display_order ASC, pi.image_id ASC
            LIMIT 1
        ) AS primary_image_url,
        (
            SELECT JSON_ARRAYAGG(
                JSON_OBJECT(
                    'image_id', ordered_images.image_id,
                    'image_url', ordered_images.image_url,
                    'is_primary', ordered_images.is_primary,
                    'display_order', ordered_images.display_order
                )
            )
            FROM (
                SELECT
                    pi.image_id,
                    pi.image_url,
                    pi.is_primary,
                    pi.display_order
                FROM product_images pi
                WHERE pi.product_id = p.product_id
                ORDER BY pi.is_primary DESC, pi.display_order ASC, pi.image_id ASC
            ) AS ordered_images
        ) AS images
    FROM products p
    INNER JOIN categories c
        ON p.category_id = c.category_id
`;

// Internal lookup: retrieve any product, including inactive products.
// This is used by product management operations.
const getProductByIdInternal = async (id) => {
    const [rows] = await db.execute(
        `${productSelect}
         WHERE p.product_id = ?`,
        [id]
    );

    return rows[0] || null;
};

// Retrieve active products for public catalogue pages.
export const getAllProducts = async () => {
    const [rows] = await db.query(
        `${productSelect}
         WHERE p.product_status = 'active'
         ORDER BY p.created_at DESC`
    );

    return rows;
};

// Retrieve one active product for public product details.
export const getProductById = async (id) => {
    const [rows] = await db.execute(
        `${productSelect}
         WHERE p.product_id = ?
         AND p.product_status = 'active'`,
        [id]
    );

    return rows[0] || null;
};

// Create a new product.
export const createProduct = async (productData) => {
    const {
        category_id,
        product_name,
        description = null,
        sku,
        price,
        stock_quantity = 0,
        product_status = 'active'
    } = productData;

    const [result] = await db.execute(
        `INSERT INTO products (
            category_id,
            product_name,
            description,
            sku,
            price,
            stock_quantity,
            product_status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            category_id,
            product_name,
            description,
            sku,
            price,
            stock_quantity,
            product_status
        ]
    );

    // Use the internal lookup so newly created inactive products
    // can still be retrieved by the administrator operation.
    return getProductByIdInternal(result.insertId);
};

// Update an existing product.
export const updateProduct = async (id, productData) => {
    const {
        category_id,
        product_name,
        description = null,
        sku,
        price,
        stock_quantity,
        product_status
    } = productData;

    const [result] = await db.execute(
        `UPDATE products
         SET
            category_id = ?,
            product_name = ?,
            description = ?,
            sku = ?,
            price = ?,
            stock_quantity = ?,
            product_status = ?
         WHERE product_id = ?`,
        [
            category_id,
            product_name,
            description,
            sku,
            price,
            stock_quantity,
            product_status,
            id
        ]
    );

    // Check whether the product exists, including inactive products.
    if (result.affectedRows === 0) {
        const existingProduct = await getProductByIdInternal(id);

        if (!existingProduct) {
            return null;
        }
    }

    // Return the updated product regardless of its status.
    return getProductByIdInternal(id);
};

// Delete a product using its ID.
export const deleteProduct = async (id) => {
    const [result] = await db.execute(
        `DELETE FROM products
         WHERE product_id = ?`,
        [id]
    );

    return result.affectedRows > 0;
};

// Search active products by name, SKU, or category name.
export const searchProducts = async (searchTerm) => {
    const searchValue = `%${searchTerm}%`;

    const [rows] = await db.execute(
        `${productSelect}
         WHERE
            p.product_status = 'active'
            AND (
                p.product_name LIKE ?
                OR p.sku LIKE ?
                OR c.category_name LIKE ?
            )
         ORDER BY p.product_name ASC`,
        [searchValue, searchValue, searchValue]
    );

    return rows;
};
