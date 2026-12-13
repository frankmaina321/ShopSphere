
import {
    getAllCategories,
    getCategoryById,
    createCategory
} from '../models/categoryModel.js';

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
// Retrieve a category by its ID.
export const getCategory = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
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
        const { category_name, description } = req.body;

        if (
            typeof category_name !== 'string' ||
            !category_name.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Category name is required.'
            });
        }

        if (
            description !== undefined &&
            description !== null &&
            typeof description !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Description must be text.'
            });
        }

        const categoryName = category_name.trim();
        const categoryDescription = description?.trim() || null;

        if (categoryName.length > 100) {
            return res.status(400).json({
                success: false,
                message: 'Category name cannot exceed 100 characters.'
            });
        }

        const category = await createCategory(
            categoryName,
            categoryDescription
        );

        res.status(201).json({
            success: true,
            message: 'Category created successfully.',
            data: category
        });
    } catch (error) {
        console.error('Create category error:', error.message);

        // MySQL error 1062 means a duplicate unique value.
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
