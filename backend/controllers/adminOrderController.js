
// Import administrator order database operations.
import {
    getAllOrders,
    getAdminOrderById,
    updateAdminOrderStatus
} from '../models/orderModel.js';

// Define every status supported by the database.
const ALLOWED_ORDER_STATUSES = [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
];

// Retrieve all customer orders for administrators.
export const getOrders = async (req, res) => {
    try {
        const orders = await getAllOrders();

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });
    } catch (error) {
        console.error('Admin get orders error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve orders.'
        });
    }
};

// Retrieve full details of a selected order.
export const getOrderDetails = async (req, res) => {
    try {
        const orderId = Number(req.params.orderId);

        // Validate the order ID before querying the database.
        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order ID.'
            });
        }

        const order = await getAdminOrderById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            });
        }

        return res.status(200).json({
            success: true,
            order
        });
    } catch (error) {
        console.error('Admin get order details error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve order details.'
        });
    }
};

// Update an order's status.
export const updateOrderStatus = async (req, res) => {
    try {
        const orderId = Number(req.params.orderId);
        const { status } = req.body;

        // Validate the order ID.
        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order ID.'
            });
        }

        // Validate the requested status.
        if (
            typeof status !== 'string' ||
            !ALLOWED_ORDER_STATUSES.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order status.',
                allowedStatuses: ALLOWED_ORDER_STATUSES
            });
        }

        const updated = await updateAdminOrderStatus(orderId, status);

        // Check whether the order exists.
        if (!updated) {
            return res.status(404).json({
                success: false,
                message: 'Order not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Order status updated successfully.',
            orderId,
            status
        });
    } catch (error) {
        // Invalid transitions are conflicts with the order's current state.
        if (error.message === 'INVALID_STATUS_TRANSITION') {
            return res.status(409).json({
                success: false,
                message: 'This order status transition is not allowed.'
            });
        }

        console.error('Admin update order status error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update order status.'
        });
    }
};
