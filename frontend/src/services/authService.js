
import api from './api';

// Register a new customer.
export const register = async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

// Log in an existing customer.
export const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
};

// Retrieve the currently authenticated customer.
export const getCurrentUser = async (token) => {
    const response = await api.get('/auth/me', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return response.data;
};
