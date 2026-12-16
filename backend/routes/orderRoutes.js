import express from 'express';

import {
    getAddresses,
    addAddress,
    createOrder,
    getOrderHistory,
    getOrderDetails
} from '../controllers/orderController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All order routes require authentication.
router.use(protect);

// Delivery addresses.
router.get('/addresses', getAddresses);
router.post('/addresses', addAddress);

// Checkout.
router.post('/checkout', createOrder);

// Customer order history and details.
router.get('/history', getOrderHistory);
router.get('/:orderId', getOrderDetails);

export default router;
