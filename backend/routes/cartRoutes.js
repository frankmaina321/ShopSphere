
import express from 'express';

import {
    getCart,
    addItem,
    updateItem,
    removeItem,
    clearCustomerCart
} from '../controllers/cartController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Retrieve the authenticated customer's cart.
router.get('/', protect, getCart);

// Add a product to the authenticated customer's cart.
router.post('/items', protect, addItem);

// Update the quantity of a cart item.
router.patch('/items/:itemId', protect, updateItem);

// Remove one item from the cart.
router.delete('/items/:itemId', protect, removeItem);

// Remove all items from the cart.
router.delete('/', protect, clearCustomerCart);

export default router;
