
import {
    getCartByUserId,
    addItemToCart,
    updateCartItemQuantity,
    removeCartItem,
    clearCart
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

// Update the quantity of an item in the customer's cart.
export const updateItem = async (req, res) => {
    try {
        if (req.user.role !== 'customer') {
            return res.status(403).json({
                success: false,
                message: 'Only customer accounts can modify a shopping cart.'
            });
        }

        const cartItemId = Number(req.params.itemId);
        const quantity = Number(req.body.quantity);

        if (
            !Number.isSafeInteger(cartItemId) ||
            cartItemId <= 0 ||
            !Number.isSafeInteger(quantity) ||
            quantity <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Valid cart item ID and quantity are required.'
            });
        }

        const cart = await updateCartItemQuantity(
            req.user.userId,
            cartItemId,
            quantity
        );

        return res.status(200).json({
            success: true,
            message: 'Cart item quantity updated successfully.',
            cart
        });
    } catch (error) {
        if (error.message === 'CART_ITEM_NOT_FOUND') {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found.'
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

        console.error('Update cart item error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update cart item.'
        });
    }
};

// Remove one item from the customer's cart.
export const removeItem = async (req, res) => {
    try {
        if (req.user.role !== 'customer') {
            return res.status(403).json({
                success: false,
                message: 'Only customer accounts can modify a shopping cart.'
            });
        }

        const cartItemId = Number(req.params.itemId);

        if (!Number.isSafeInteger(cartItemId) || cartItemId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'A valid cart item ID is required.'
            });
        }

        const cart = await removeCartItem(
            req.user.userId,
            cartItemId
        );

        return res.status(200).json({
            success: true,
            message: 'Cart item removed successfully.',
            cart
        });
    } catch (error) {
        if (error.message === 'CART_ITEM_NOT_FOUND') {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found.'
            });
        }

        console.error('Remove cart item error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to remove cart item.'
        });
    }
};

// Clear all items from the customer's cart.
export const clearCustomerCart = async (req, res) => {
    try {
        if (req.user.role !== 'customer') {
            return res.status(403).json({
                success: false,
                message: 'Only customer accounts can modify a shopping cart.'
            });
        }

        const cart = await clearCart(req.user.userId);

        return res.status(200).json({
            success: true,
            message: 'Shopping cart cleared successfully.',
            cart
        });
    } catch (error) {
        console.error('Clear cart error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to clear shopping cart.'
        });
    }
};