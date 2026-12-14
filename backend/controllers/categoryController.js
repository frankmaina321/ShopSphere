
// Import category database operations.
import {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
} from '../models/categoryModel.js';

// Validate category IDs received through URL parameters.
const getValidCategoryId = (value) => {
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
};

// Validate category request data.
const validateCategoryData = (categoryName, description) => {
    if (
        typeof categoryName !== 'string' ||
        !categoryName.trim()
    ) {
        return 'Category name is required.';
    }

    if (categoryName.trim().length > 100) {
        return 'Category name cannot exceed 100 characters.';
    }

    if (
        description !== undefined &&
        description !== null &&
        typeof description !== 'string'
    ) {
        return 'Description must be text.';
    }

    return null;
};

// GET /api/categories
// Retrieve all categories.
export const getCategories = async (req, res) => {
    try {
        const categories = await getAllCategories();

        res.status(200).json({
            success: true,
            count: categories.length,
            data: categories
        });
    } catch (error) {
        console.error('Get categories error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve categories.'
        });
    }
};

// GET /api/categories/:id
// Retrieve one category.
export const getCategory = async (req, res) => {
    try {
        const id = getValidCategoryId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category ID.'
            });
        }

        const category = await getCategoryById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found.'
            });
        }

        res.status(200).json({
            success: true,
            data: category
        });
    } catch (error) {
        console.error('Get category error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve category.'
        });
    }
};

// POST /api/categories
// Create a new category.
export const addCategory = async (req, res) => {
    try {
        const { category_name, description } = req.body || {};

        const validationError = validateCategoryData(
            category_name,
            description
        );

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const category = await createCategory(
            category_name.trim(),
            description?.trim() || null
        );

        res.status(201).json({
            success: true,
            message: 'Category created successfully.',
            data: category
        });
    } catch (error) {
        console.error('Create category error:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'This category already exists.'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Unable to create category.'
        });
    }
};

// PUT /api/categories/:id
// Update an existing category.
export const editCategory = async (req, res) => {
    try {
        const id = getValidCategoryId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category ID.'
            });
        }

        const { category_name, description } = req.body || {};

        const validationError = validateCategoryData(
            category_name,
            description
        );

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const category = await updateCategory(
            id,
            category_name.trim(),
            description?.trim() || null
        );

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Category updated successfully.',
            data: category
        });
    } catch (error) {
        console.error('Update category error:', error.message);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Another category already uses this name.'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Unable to update category.'
        });
    }
};

// DELETE /api/categories/:id
// Delete an existing category.
export const removeCategory = async (req, res) => {
    try {
        const id = getValidCategoryId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category ID.'
            });
        }

        const deleted = await deleteCategory(id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Category not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Category deleted successfully.'
        });
    } catch (error) {
        console.error('Delete category error:', error.message);

        if (
            error.code === 'ER_ROW_IS_REFERENCED_2' ||
            error.errno === 1451
        ) {
            return res.status(409).json({
                success: false,
                message: 'Cannot delete this category because products are associated with it.'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Unable to delete category.'
        });
    }
};
