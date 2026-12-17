
import express from 'express';

// Import category controller functions.
import {
    getCategories,
    getCategory,
    addCategory,
    editCategory,
    removeCategory
} from '../controllers/categoryController.js';

// Import authentication and administrator authorization middleware.
import {
    protect,
    adminOnly
} from '../middleware/authMiddleware.js';

// Create an Express router for category endpoints.
const router = express.Router();

// GET /api/categories
// Public route: Retrieve all categories.
router.get('/', getCategories);

// GET /api/categories/:id
// Public route: Retrieve one category.
router.get('/:id', getCategory);

// POST /api/categories
// Protected route: Only administrators can create categories.
router.post('/', protect, adminOnly, addCategory);

// PUT /api/categories/:id
// Protected route: Only administrators can update categories.
router.put('/:id', protect, adminOnly, editCategory);

// DELETE /api/categories/:id
// Protected route: Only administrators can delete categories.
router.delete('/:id', protect, adminOnly, removeCategory);

// Export the router.
export default router;
