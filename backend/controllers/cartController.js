
import {
    getCartByUserId,
    addItemToCart
} from '../models/cartModel.js';

// Retrieve the authenticated customer's active cart.
export const getCart = async (req, res) => {
    try {
        if (req.user.role !== 'customer') {
            return res.status(403).json({
                success: false,
                message: 'Only customer accounts can access a shopping cart.'
            });
        }

        const cart = await getCartByUserId(req.user.userId);

        return res.status(200).json({
            success: true,
            message: 'Cart retrieved successfully.',
            cart
        });
    } catch (error) {
        console.error('Get cart error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve shopping cart.'
        });
    }
};

// Add a product to the authenticated customer's cart.
export const addItem = async (req, res) => {
    try {
        if (req.user.role !== 'customer') {
            return res.status(403).json({
                success: false,
                message: 'Only customer accounts can modify a shopping cart.'
            });
        }

        const productId = Number(req.body.product_id);
        const quantity = Number(req.body.quantity ?? 1);

        if (
            !Number.isSafeInteger(productId) ||
            productId <= 0 ||
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Valid product ID and quantity are required.'
            });
        }

        const cart = await addItemToCart(
            req.user.userId,
            productId,
            quantity
        );

        return res.status(200).json({
            success: true,
            message: 'Product added to cart successfully.',
            cart
        });
    } catch (error) {
        if (error.message === 'PRODUCT_NOT_FOUND') {
            return res.status(404).json({
                success: false,
                message: 'Product not found.'
            });
        }

        if (error.message === 'PRODUCT_INACTIVE') {
            return res.status(400).json({
                success: false,
                message: 'This product is not currently available.'
            });
        }

        if (error.message === 'INSUFFICIENT_STOCK') {
            return res.status(400).json({
                success: false,
                message: 'Requested quantity exceeds available stock.'
            });
        }

        console.error('Add cart item error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to add product to cart.'
        });
    }
};
