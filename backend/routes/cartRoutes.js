
import express from 'express';

import {
    getCart,
    addItem
} from '../controllers/cartController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Retrieve the authenticated customer's cart.
router.get('/', protect, getCart);

// Add a product to the authenticated customer's cart.
router.post('/items', protect, addItem);

export default router;
