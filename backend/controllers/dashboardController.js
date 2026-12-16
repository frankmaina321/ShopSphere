
import { getDashboardStats } from '../models/dashboardModel.js';

export const getDashboard = async (req, res) => {
    try {
        const stats = await getDashboardStats();

        return res.status(200).json({
            success: true,
            message: 'Dashboard statistics retrieved successfully.',
            stats
        });
    } catch (error) {
        console.error('Dashboard statistics error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve dashboard statistics.'
        });
    }
};
