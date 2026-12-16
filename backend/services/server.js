
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import db from '../config/db.js';
import adminOrderRoutes from '../routes/adminOrderRoutes.js';
import dashboardRoutes from '../routes/dashboardRoutes.js';

import categoryRoutes from '../routes/categoryRoutes.js';
import productRoutes from '../routes/productRoutes.js';
import authRoutes from '../routes/authRoutes.js';
import cartRoutes from '../routes/cartRoutes.js';
import orderRoutes from '../routes/orderRoutes.js';

// Load environment variables.
dotenv.config();

// Initialize the Express application.
const app = express();

// Configure the server port.
const PORT = process.env.PORT || 5000;

// Enable communication with the frontend.
app.use(cors());

// Allow JSON request bodies.
app.use(express.json());

// ============================================
// HEALTH CHECK ROUTES
// ============================================

app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'ShopSphere API is running successfully!'
    });
});

app.get('/api/health/db', async (req, res) => {
    try {
        await db.query('SELECT 1');

        res.status(200).json({
            success: true,
            message: 'MySQL database connection successful.'
        });
    } catch (error) {
        console.error('Database connection error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to connect to the database.'
        });
    }
});

// ============================================
// API ROUTES
// ============================================

app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
    console.log(`ShopSphere backend running on port ${PORT}`);
});
