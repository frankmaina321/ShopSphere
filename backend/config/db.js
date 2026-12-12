
// Import the MYSQL2 library for database connectivity
import mysql from 'mysql2/promise';

// Import dotenv to load settings from the .env file
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Create a reusable MySQL connection pool
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,

    // Allow RSA public-key retrieval for local MySQL authentication
    allowPublicKeyRetrieval: true,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Export the pool so other backend files can access the database
export default db;
