import api from './api';

const TOKEN_KEY = 'shopsphere_token';

const getAuthConfig = () => {
    const token = sessionStorage.getItem(TOKEN_KEY);

    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
};

// Get saved delivery addresses.
export const getAddresses = async () => {
    const response = await api.get('/orders/addresses', getAuthConfig());
    return response.data;
};

// Add a delivery address.
export const addAddress = async (address) => {
    const response = await api.post('/orders/addresses', address, getAuthConfig());
    return response.data;
};

// Place an order.
export const checkout = async (orderData) => {
    const response = await api.post('/orders/checkout', orderData, getAuthConfig());
    return response.data;
};

// Get customer order history.
export const getOrderHistory = async () => {
    const response = await api.get('/orders/history', getAuthConfig());
    return response.data;
};

// Get one order's details.
export const getOrderDetails = async (orderId) => {
    const response = await api.get(`/orders/${orderId}`, getAuthConfig());
    return response.data;
};
