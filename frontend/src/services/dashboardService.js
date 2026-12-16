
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

export const getDashboardStats = async () => {
    const response = await api.get(
        '/admin/dashboard',
        getAuthConfig()
    );

    return response.data;
};
