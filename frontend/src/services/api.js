
import axios from 'axios';

// Create a reusable Axios instance for ShopSphere.
const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 10000
});

// Automatically attach the customer's authentication token to API requests.
api.interceptors.request.use(
    (config) => {
        // Retrieve the token saved during login.
        const token = sessionStorage.getItem('shopsphere_token');

        // Add the Bearer token when the customer is authenticated.
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        // Forward request configuration errors.
        return Promise.reject(error);
    }
);

export default api;
