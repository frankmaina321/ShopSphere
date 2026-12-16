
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

// Retrieve all orders for the admin dashboard.
export const getAdminOrders = async () => {
    const response = await api.get(
        '/admin/orders',
        getAuthConfig()
    );

    return response.data;
};

// Retrieve complete details of one order.
export const getAdminOrderDetails = async (orderId) => {
    const response = await api.get(
        `/admin/orders/${orderId}`,
        getAuthConfig()
    );

    return response.data;
};

// Update an order's status.
export const updateAdminOrderStatus = async (orderId, status) => {
    const response = await api.patch(
        `/admin/orders/${orderId}/status`,
        { status },
        getAuthConfig()
    );

    return response.data;
};
