
import express from 'express';

import {
    getCategories,
    getCategory,
    addCategory
} from '../controllers/categoryController.js';

// Create an Express router for category endpoints.
const router = express.Router();

// GET /api/categories
router.get('/', getCategories);

// GET /api/categories/:id
router.get('/:id', getCategory);

// POST /api/categories
router.post('/', addCategory);

export default router;
