
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
// Import product routes.
import productRoutes from '../routes/productRoutes.js';

// Import the shared MySQL connection pool.
import db from '../config/db.js';

// Import category routes.
import categoryRoutes from '../routes/categoryRoutes.js';

// Load environment variables.
dotenv.config();

// Initialize the Express application.
const app = express();

// Configure the server port.
const PORT = process.env.PORT || 5000;

// Enable communication with the frontend.
app.use(cors());

// Allow the server to receive JSON request bodies.
app.use(express.json());

// ============================================
// HEALTH CHECK ROUTES
// ============================================

// Check whether the API server is running.
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'ShopSphere API is running successfully!'
    });
});

// Check whether the database connection works.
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

// Register category endpoints.
app.use('/api/categories', categoryRoutes);
// Register product endpoints.
app.use('/api/products', productRoutes);

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
    console.log(`ShopSphere backend running on port ${PORT}`);
});
