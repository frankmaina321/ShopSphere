
// Import the shared MySQL connection pool.
import db from '../config/db.js';

// Retrieve all products, including their category names.
export const getAllProducts = async () => {
    const [rows] = await db.query(
        `SELECT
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
            p.updated_at
         FROM products p
         INNER JOIN categories c
            ON p.category_id = c.category_id
         ORDER BY p.created_at DESC`
    );

    return rows;
};

// Retrieve a single product using its ID.
export const getProductById = async (id) => {
    const [rows] = await db.execute(
        `SELECT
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
            p.updated_at
         FROM products p
         INNER JOIN categories c
            ON p.category_id = c.category_id
         WHERE p.product_id = ?`,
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

    return getProductById(result.insertId);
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

    if (result.affectedRows === 0) {
        const existingProduct = await getProductById(id);

        if (!existingProduct) {
            return null;
        }
    }

    return getProductById(id);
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

// Search products by name, SKU, or category name.
export const searchProducts = async (searchTerm) => {
    const searchValue = `%${searchTerm}%`;

    const [rows] = await db.execute(
        `SELECT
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
            p.updated_at
         FROM products p
         INNER JOIN categories c
            ON p.category_id = c.category_id
         WHERE
            p.product_name LIKE ?
            OR p.sku LIKE ?
            OR c.category_name LIKE ?
         ORDER BY p.product_name ASC`,
        [searchValue, searchValue, searchValue]
    );

    return rows;
};
