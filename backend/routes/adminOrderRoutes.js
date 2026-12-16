
import express from 'express';

import {
    getOrders,
    getOrderDetails,
    updateOrderStatus
} from '../controllers/adminOrderController.js';

import {
    protect,
    adminOnly
} from '../middleware/authMiddleware.js';

const router = express.Router();

// All administrator order routes require authentication and admin access.
router.use(protect, adminOnly);

// Retrieve all orders.
router.get('/', getOrders);

// Update an order's status.
router.patch('/:orderId/status', updateOrderStatus);

// Retrieve one order with full details.
router.get('/:orderId', getOrderDetails);

export default router;
