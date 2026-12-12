// Import Express to create the backend application
import express from 'express';

//Import CORS to allow communication with frontend
import cors from 'cors';

//Import dotenv to access environment variables
import dotenv from 'dotenv';

//Import MYSQL connection pool
import db from '../config/db.js';

//Load environment variables
dotenv.config();

//Initialize the express application
const app = express();

//Set the server port from environment variables
const PORT = process.env.PORT || 5000;

//Enable cross origin resources sharing
app.use(cors());

//Allow the server to receive JSON request bodies
app.use(express.json());

//Basic API health check route
//Confirms the backend server is running.
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'ShopSphere API is running successfully!'
    });
});

//Database health-check route. Checks whether the backend can communicate with MYSQL
app.get('/api/health/db', async (req, res) => {
    try{
        //Execute a simple query to test connection
        await db.query('SELECT 1');
        res.status(200).json({
            success: true,
            message: 'MYSQL database connection successfull'
        });
    } catch (error) {
        //Log the actual error for development troubleshooting.
        console.error('Database connection error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to connect to the database.'
        });
    }
});

// Start the Express server and display the actual port number.
app.listen(PORT, () => {
    console.log(`ShopSphere backend running on port ${PORT}`);
});