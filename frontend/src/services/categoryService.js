
import api from './api';

// Retrieve all categories from the backend.
export const getCategories = async () => {
    const response = await api.get('/categories');
    return response.data;
};

// Retrieve one category by its ID.
export const getCategoryById = async (categoryId) => {
    const response = await api.get(`/categories/${categoryId}`);
    return response.data;
};
