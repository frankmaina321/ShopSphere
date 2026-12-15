
import api from './api';

// Retrieve all products.
export const getProducts = async () => {
    const response = await api.get('/products');
    return response.data;
};

// Retrieve a single product by ID.
export const getProductById = async (productId) => {
    const response = await api.get(`/products/${productId}`);
    return response.data;
};

// Search products using a search term.
export const searchProducts = async (searchTerm) => {
    const response = await api.get('/products/search', {
        params: { q: searchTerm }
    });
    return response.data;
};
