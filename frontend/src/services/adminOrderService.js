
import api from './api';

// Retrieve all orders for the admin dashboard.
export const getAdminOrders = async () => {
    const response = await api.get('/admin/orders');
    return response.data;
};

// Retrieve complete details of one order.
export const getAdminOrderDetails = async (orderId) => {
    const response = await api.get(`/admin/orders/${orderId}`);
    return response.data;
};

// Update an order's status.
export const updateAdminOrderStatus = async (orderId, status) => {
    const response = await api.patch(
        `/admin/orders/${orderId}/status`,
        { status }
    );

    return response.data;
};
