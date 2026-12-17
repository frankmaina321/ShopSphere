
import api from './api';

// Retrieve the customer's cart.
export const getCart = async () => {
    const response = await api.get('/cart');
    return response.data;
};

// Add a product to the cart.
export const addCartItem = async (productId, quantity = 1) => {
    const response = await api.post('/cart/items', {
        product_id: productId,
        quantity
    });

    return response.data;
};

// Update an existing cart item's quantity.
export const updateCartItem = async (itemId, quantity) => {
    const response = await api.patch(
        `/cart/items/${itemId}`,
        { quantity }
    );

    return response.data;
};

// Remove one item from the cart.
export const removeCartItem = async (itemId) => {
    const response = await api.delete(`/cart/items/${itemId}`);
    return response.data;
};

// Clear all items from the cart.
export const clearCart = async () => {
    const response = await api.delete('/cart');
    return response.data;
};
