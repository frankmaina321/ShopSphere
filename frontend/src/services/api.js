
import axios from 'axios';

// Create a reusable Axios instance for ShopSphere.
const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json'
    },
    timeout: 10000
});

export default api;
