import {
    getCustomerAddresses,
    createCustomerAddress,
    placeCustomerOrder,
    getCustomerOrders,
    getCustomerOrderById
} from '../models/orderModel.js';

// Ensure that only customer accounts use checkout.
const requireCustomer = (req, res) => {
    if (req.user.role !== 'customer') {
        res.status(403).json({
            success: false,
            message: 'Only customer accounts can access checkout.'
        });

        return false;
    }

    return true;
};

// Retrieve saved delivery addresses.
export const getAddresses = async (req, res) => {
    try {
        if (!requireCustomer(req, res)) return;

        const addresses = await getCustomerAddresses(req.user.userId);

        return res.status(200).json({
            success: true,
            addresses
        });
    } catch (error) {
        console.error('Get addresses error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve delivery addresses.'
        });
    }
};

// Create a delivery address.
export const addAddress = async (req, res) => {
    try {
        if (!requireCustomer(req, res)) return;

        const {
            recipient_name,
            phone_number,
            address_line,
            city,
            county,
            postal_code,
            country,
            is_default
        } = req.body;

        if (
            !recipient_name?.trim() ||
            !phone_number?.trim() ||
            !address_line?.trim() ||
            !city?.trim() ||
            !county?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Recipient name, phone, address, city and county are required.'
            });
        }

        if (
            recipient_name.trim().length > 120 ||
            phone_number.trim().length > 20 ||
            address_line.trim().length > 255 ||
            city.trim().length > 100 ||
            county.trim().length > 100 ||
            (postal_code && postal_code.trim().length > 20) ||
            (country && country.trim().length > 100)
        ) {
            return res.status(400).json({
                success: false,
                message: 'One or more address fields exceed the allowed length.'
            });
        }

        const address = await createCustomerAddress(
            req.user.userId,
            {
                recipient_name: recipient_name.trim(),
                phone_number: phone_number.trim(),
                address_line: address_line.trim(),
                city: city.trim(),
                county: county.trim(),
                postal_code: postal_code?.trim() || null,
                country: country?.trim() || 'Kenya',
                is_default: is_default === true
            }
        );

        return res.status(201).json({
            success: true,
            message: 'Delivery address saved successfully.',
            address
        });
    } catch (error) {
        console.error('Add address error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to save delivery address.'
        });
    }
};

// Place an order from the customer's active cart.
export const createOrder = async (req, res) => {
    try {
        if (!requireCustomer(req, res)) return;

        const addressId = Number(req.body.address_id);
        const orderNotes = req.body.order_notes || '';

        if (!Number.isSafeInteger(addressId) || addressId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'A valid delivery address is required.'
            });
        }

        if (
            typeof orderNotes !== 'string' ||
            orderNotes.length > 2000
        ) {
            return res.status(400).json({
                success: false,
                message: 'Order notes must be 2000 characters or fewer.'
            });
        }

        // Delivery fee is controlled by the server, never the customer.
        const deliveryFee = 0;

        const order = await placeCustomerOrder(
            req.user.userId,
            addressId,
            orderNotes.trim(),
            deliveryFee
        );

        return res.status(201).json({
            success: true,
            message: 'Order placed successfully. Payment is pending.',
            order
        });
    } catch (error) {
        if (error.message === 'ADDRESS_NOT_FOUND') {
            return res.status(404).json({
                success: false,
                message: 'Delivery address not found.'
            });
        }

        if (error.message === 'CART_EMPTY') {
            return res.status(400).json({
                success: false,
                message: 'Your shopping cart is empty.'
            });
        }

        if (error.message === 'PRODUCT_INACTIVE') {
            return res.status(400).json({
                success: false,
                message: 'One or more products are no longer available.'
            });
        }

        if (error.message === 'INSUFFICIENT_STOCK') {
            return res.status(400).json({
                success: false,
                message: 'There is insufficient stock for one or more products.'
            });
        }

        console.error('Create order error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to place your order.'
        });
    }
};

// Retrieve the customer's order history.
export const getOrderHistory = async (req, res) => {
    try {
        if (!requireCustomer(req, res)) return;

        const orders = await getCustomerOrders(req.user.userId);

        return res.status(200).json({
            success: true,
            orders
        });
    } catch (error) {
        console.error('Get order history error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve order history.'
        });
    }
};

// Retrieve one order belonging to the authenticated customer.
export const getOrderDetails = async (req, res) => {
    try {
        if (!requireCustomer(req, res)) return;

        const orderId = Number(req.params.orderId);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'A valid order ID is required.'
            });
        }

        const order = await getCustomerOrderById(
            req.user.userId,
            orderId
        );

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
        console.error('Get order details error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve order details.'
        });
    }
};
