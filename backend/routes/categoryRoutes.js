import express from 'express';
import {
    getCategories,
    getCategory,
    addCategory,
    editCategory,
    removeCategory
} from '../controllers/categoryController.js';

// Create an express route for category endpoints
const router = express.Router();

// GET /api/categories. Retrieve all categories
router.get('/', getCategories);

// GET /api/categories/:id. Retrieve one category
router.get('/:id', getCategory);

//POST /api/categories Create a category
router.post('/', addCategory);

//PUT /api/categories/:id Update a category
router.put('/:id', editCategory);

//DELETE /api/categories/:id Delete a category
router.delete('/:id', removeCategory);

export default router;