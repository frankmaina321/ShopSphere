
import db from '../config/db.js';
import { randomUUID } from 'crypto';

// Retrieve all saved delivery addresses for a customer.
export const getCustomerAddresses = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            address_id,
            recipient_name,
            phone_number,
            address_line,
            city,
            county,
            postal_code,
            country,
            is_default
         FROM addresses
         WHERE user_id = ?
         ORDER BY is_default DESC, created_at DESC`,
        [userId]
    );

    return rows;
};

// Create a delivery address for a customer.
export const createCustomerAddress = async (userId, address) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        if (address.is_default) {
            await connection.execute(
                'UPDATE addresses SET is_default = 0 WHERE user_id = ?',
                [userId]
            );
        }

        const [result] = await connection.execute(
            `INSERT INTO addresses (
                user_id,
                recipient_name,
                phone_number,
                address_line,
                city,
                county,
                postal_code,
                country,
                is_default
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                address.recipient_name,
                address.phone_number,
                address.address_line,
                address.city,
                address.county,
                address.postal_code || null,
                address.country || 'Kenya',
                address.is_default ? 1 : 0
            ]
        );

        await connection.commit();

        const [rows] = await db.execute(
            `SELECT
                address_id,
                recipient_name,
                phone_number,
                address_line,
                city,
                county,
                postal_code,
                country,
                is_default
             FROM addresses
             WHERE address_id = ? AND user_id = ?`,
            [result.insertId, userId]
        );

        return rows[0];
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

// Generate a unique order number.
const generateOrderNumber = () => {
    const date = new Date().toISOString().replace(/[-:.TZ]/g, '');
    const reference = randomUUID().split('-')[0].toUpperCase();

    return `SS-${date}-${reference}`;
};

// Place an order using the customer's active cart.
export const placeCustomerOrder = async (
    userId,
    addressId,
    orderNotes = '',
    deliveryFee = 0
) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Verify that the delivery address belongs to this customer.
        const [addresses] = await connection.execute(
            `SELECT address_id
             FROM addresses
             WHERE address_id = ? AND user_id = ?
             FOR UPDATE`,
            [addressId, userId]
        );

        if (addresses.length === 0) {
            throw new Error('ADDRESS_NOT_FOUND');
        }

        // Lock the customer's active cart.
        const [carts] = await connection.execute(
            `SELECT cart_id
             FROM carts
             WHERE user_id = ? AND cart_status = 'active'
             LIMIT 1
             FOR UPDATE`,
            [userId]
        );

        if (carts.length === 0) {
            throw new Error('CART_EMPTY');
        }

        const cartId = carts[0].cart_id;

        // Lock cart products and read their current prices and stock.
        const [items] = await connection.execute(
            `SELECT
                ci.product_id,
                ci.quantity,
                p.product_name,
                p.price,
                p.stock_quantity,
                p.product_status
             FROM cart_items ci
             INNER JOIN products p ON ci.product_id = p.product_id
             WHERE ci.cart_id = ?
             ORDER BY ci.product_id
             FOR UPDATE`,
            [cartId]
        );

        if (items.length === 0) {
            throw new Error('CART_EMPTY');
        }

        let subtotal = 0;

        for (const item of items) {
            if (item.product_status !== 'active') {
                throw new Error('PRODUCT_INACTIVE');
            }

            if (item.quantity > item.stock_quantity) {
                throw new Error('INSUFFICIENT_STOCK');
            }

            subtotal += Number(item.price) * item.quantity;
        }

        subtotal = Number(subtotal.toFixed(2));

        const totalAmount = Number(
            (subtotal + deliveryFee).toFixed(2)
        );

        const orderNumber = generateOrderNumber();

        // Create the order.
        const [orderResult] = await connection.execute(
            `INSERT INTO orders (
                user_id,
                address_id,
                order_number,
                order_status,
                subtotal,
                delivery_fee,
                total_amount,
                currency,
                order_notes
            )
            VALUES (?, ?, ?, 'pending', ?, ?, ?, 'KES', ?)`,
            [
                userId,
                addressId,
                orderNumber,
                subtotal,
                deliveryFee,
                totalAmount,
                orderNotes || null
            ]
        );

        const orderId = orderResult.insertId;

        // Save order items and deduct stock.
        for (const item of items) {
            const itemSubtotal = Number(
                (Number(item.price) * item.quantity).toFixed(2)
            );

            await connection.execute(
                `INSERT INTO order_items (
                    order_id,
                    product_id,
                    product_name,
                    quantity,
                    unit_price,
                    subtotal
                )
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.product_name,
                    item.quantity,
                    item.price,
                    itemSubtotal
                ]
            );

            const [stockResult] = await connection.execute(
                `UPDATE products
                 SET stock_quantity = stock_quantity - ?
                 WHERE product_id = ?
                   AND product_status = 'active'
                   AND stock_quantity >= ?`,
                [
                    item.quantity,
                    item.product_id,
                    item.quantity
                ]
            );

            if (stockResult.affectedRows !== 1) {
                throw new Error('INSUFFICIENT_STOCK');
            }
        }

        // Create a simulated pending payment record.
        const paymentReference = `PAY-${randomUUID().toUpperCase()}`;

        await connection.execute(
            `INSERT INTO payments (
                order_id,
                payment_reference,
                payment_method,
                payment_status,
                amount,
                currency,
                payment_notes
            )
            VALUES (?, ?, 'simulated', 'pending', ?, 'KES', ?)`,
            [
                orderId,
                paymentReference,
                totalAmount,
                'Simulated payment awaiting confirmation.'
            ]
        );

        // Clear the cart only after all order records are created.
        await connection.execute(
            'DELETE FROM cart_items WHERE cart_id = ?',
            [cartId]
        );

        await connection.commit();

        return {
            order_id: orderId,
            order_number: orderNumber,
            order_status: 'pending',
            subtotal,
            delivery_fee: deliveryFee,
            total_amount: totalAmount,
            currency: 'KES',
            payment_reference: paymentReference,
            items: items.map((item) => ({
                product_id: item.product_id,
                product_name: item.product_name,
                quantity: item.quantity,
                unit_price: Number(item.price),
                subtotal: Number(
                    (Number(item.price) * item.quantity).toFixed(2)
                )
            }))
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

// Retrieve a customer's order history.
export const getCustomerOrders = async (userId) => {
    const [orders] = await db.execute(
        `SELECT
            order_id,
            order_number,
            order_status,
            subtotal,
            delivery_fee,
            total_amount,
            currency,
            created_at
         FROM orders
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [userId]
    );

    return orders;
};

// Retrieve one order with its items.
export const getCustomerOrderById = async (userId, orderId) => {
    const [orders] = await db.execute(
        `SELECT
            o.order_id,
            o.order_number,
            o.order_status,
            o.subtotal,
            o.delivery_fee,
            o.total_amount,
            o.currency,
            o.order_notes,
            o.created_at,
            a.recipient_name,
            a.phone_number,
            a.address_line,
            a.city,
            a.county,
            a.country
         FROM orders o
         LEFT JOIN addresses a ON o.address_id = a.address_id
         WHERE o.order_id = ? AND o.user_id = ?
         LIMIT 1`,
        [orderId, userId]
    );

    if (orders.length === 0) {
        return null;
    }

    const [items] = await db.execute(
        `SELECT
            order_item_id,
            product_id,
            product_name,
            quantity,
            unit_price,
            subtotal
         FROM order_items
         WHERE order_id = ?
         ORDER BY order_item_id`,
        [orderId]
    );

    return {
        ...orders[0],
        items
    };
};

// Retrieve all orders for administrator management.
export const getAllOrders = async () => {
    const [orders] = await db.execute(
        `SELECT
            o.order_id,
            o.user_id,
            o.address_id,
            o.order_number,
            o.order_status,
            o.subtotal,
            o.delivery_fee,
            o.total_amount,
            o.currency,
            o.created_at,
            u.full_name,
            u.email
         FROM orders o
         INNER JOIN users u ON o.user_id = u.user_id
         ORDER BY o.created_at DESC`
    );

    return orders;
};

// Retrieve any order with customer, delivery, item and payment details.
export const getAdminOrderById = async (orderId) => {
    const [orders] = await db.execute(
        `SELECT
            o.order_id,
            o.user_id,
            o.order_number,
            o.order_status,
            o.subtotal,
            o.delivery_fee,
            o.total_amount,
            o.currency,
            o.order_notes,
            o.created_at,
            u.full_name,
            u.email,
            a.recipient_name,
            a.phone_number,
            a.address_line,
            a.city,
            a.county,
            a.country
         FROM orders o
         INNER JOIN users u ON o.user_id = u.user_id
         LEFT JOIN addresses a ON o.address_id = a.address_id
         WHERE o.order_id = ?
         LIMIT 1`,
        [orderId]
    );

    if (orders.length === 0) {
        return null;
    }

    const [items] = await db.execute(
        `SELECT
            order_item_id,
            product_id,
            product_name,
            quantity,
            unit_price,
            subtotal
         FROM order_items
         WHERE order_id = ?
         ORDER BY order_item_id`,
        [orderId]
    );

    const [payments] = await db.execute(
        `SELECT
            payment_id,
            payment_reference,
            payment_method,
            payment_status,
            amount,
            currency,
            transaction_reference,
            payment_notes,
            paid_at,
            created_at
         FROM payments
         WHERE order_id = ?
         ORDER BY created_at DESC`,
        [orderId]
    );

    return {
        ...orders[0],
        items,
        payments
    };
};

// Define the permitted order status transitions.
const ORDER_STATUS_TRANSITIONS = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['processing', 'cancelled'],
    processing: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: []
};

// Update an order's status safely from the administrator dashboard.
export const updateAdminOrderStatus = async (orderId, status) => {
    const connection = await db.getConnection();
    let transactionStarted = false;

    try {
        await connection.beginTransaction();
        transactionStarted = true;

        // Lock the order while checking its current status.
        const [orders] = await connection.execute(
            `SELECT order_id, order_status
             FROM orders
             WHERE order_id = ?
             FOR UPDATE`,
            [orderId]
        );

        // Return false when the requested order does not exist.
        if (orders.length === 0) {
            await connection.commit();
            transactionStarted = false;
            return false;
        }

        const currentStatus = orders[0].order_status;

        // Check whether the requested transition is permitted.
        const allowedTransitions =
            ORDER_STATUS_TRANSITIONS[currentStatus] || [];

        if (!allowedTransitions.includes(status)) {
            throw new Error('INVALID_STATUS_TRANSITION');
        }

        // Apply the status change after validation succeeds.
        await connection.execute(
            `UPDATE orders
             SET order_status = ?
             WHERE order_id = ?`,
            [status, orderId]
        );

        await connection.commit();
        transactionStarted = false;

        return true;
    } catch (error) {
        // Roll back without hiding the original error.
        if (transactionStarted) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error('Order status rollback failed:', rollbackError);
            }
        }

        throw error;
    } finally {
        connection.release();
    }
};
