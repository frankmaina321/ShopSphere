
// Import the shared MySQL connection pool.
import db from '../config/db.js';

// Retrieve all categories, ordered alphabetically.
export const getAllCategories = async () => {
    const [rows] = await db.query(
        `SELECT category_id, category_name, description,
                created_at, updated_at
         FROM categories
         ORDER BY category_name ASC`
    );

    return rows;
};

// Retrieve a single category using its ID.
export const getCategoryById = async (id) => {
    const [rows] = await db.execute(
        `SELECT category_id, category_name, description,
                created_at, updated_at
         FROM categories
         WHERE category_id = ?`,
        [id]
    );

    return rows[0] || null;
};

// Create a new category.
export const createCategory = async (categoryName, description = null) => {
    const [result] = await db.execute(
        `INSERT INTO categories (category_name, description)
         VALUES (?, ?)`,
        [categoryName, description]
    );

    return getCategoryById(result.insertId);
};

// Update an existing category.
export const updateCategory = async (id, categoryName, description = null) => {
    const [result] = await db.execute(
        `UPDATE categories
         SET category_name = ?, description = ?
         WHERE category_id = ?`,
        [categoryName, description, id]
    );

    if (result.affectedRows === 0) {
        const existingCategory = await getCategoryById(id);

        if (!existingCategory) {
            return null;
        }
    }

    return getCategoryById(id);
};

// Delete a category using its ID.
export const deleteCategory = async (id) => {
    const [result] = await db.execute(
        `DELETE FROM categories
         WHERE category_id = ?`,
        [id]
    );

    return result.affectedRows > 0;
};
