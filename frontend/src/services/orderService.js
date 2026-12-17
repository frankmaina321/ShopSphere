
import api from './api';

// Get saved delivery addresses.
export const getAddresses = async () => {
    const response = await api.get('/orders/addresses');
    return response.data;
};

// Add a delivery address.
export const addAddress = async (address) => {
    const response = await api.post('/orders/addresses', address);
    return response.data;
};

// Place an order.
export const checkout = async (orderData) => {
    const response = await api.post('/orders/checkout', orderData);
    return response.data;
};

// Get customer order history.
export const getOrderHistory = async () => {
    const response = await api.get('/orders/history');
    return response.data;
};

// Get one order's details.
export const getOrderDetails = async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
};
