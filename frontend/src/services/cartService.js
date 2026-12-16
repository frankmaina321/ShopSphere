
import api from './api';

const TOKEN_KEY = 'shopsphere_token';

// Attach the authenticated customer's JWT to cart requests.
const getAuthConfig = () => {
    const token = sessionStorage.getItem(TOKEN_KEY);

    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
};

// Retrieve the customer's cart.
export const getCart = async () => {
    const response = await api.get('/cart', getAuthConfig());
    return response.data;
};

// Add a product to the cart.
export const addCartItem = async (productId, quantity = 1) => {
    const response = await api.post(
        '/cart/items',
        {
            product_id: productId,
            quantity
        },
        getAuthConfig()
    );

    return response.data;
};

// Update an existing cart item's quantity.
export const updateCartItem = async (itemId, quantity) => {
    const response = await api.patch(
        `/cart/items/${itemId}`,
        { quantity },
        getAuthConfig()
    );

    return response.data;
};

// Remove one item from the cart.
export const removeCartItem = async (itemId) => {
    const response = await api.delete(
        `/cart/items/${itemId}`,
        getAuthConfig()
    );

    return response.data;
};

// Clear all items from the cart.
export const clearCart = async () => {
    const response = await api.delete('/cart', getAuthConfig());
    return response.data;
};
