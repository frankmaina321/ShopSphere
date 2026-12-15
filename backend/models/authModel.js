import db from '../config/db.js';

// Find a customer by email address.
export const findUserByEmail = async (email) => {
    const [rows] = await db.execute(
        `SELECT
            user_id,
            full_name,
            email,
            phone_number,
            password_hash,
            role,
            account_status,
            created_at
         FROM users
         WHERE email = ?
         LIMIT 1`,
        [email]
    );

    return rows[0] || null;
};

// Register a new customer.
export const createUser = async (userData) => {
    const {
        full_name,
        email,
        phone_number,
        password_hash
    } = userData;

    const [result] = await db.execute(
        `INSERT INTO users (
            full_name,
            email,
            phone_number,
            password_hash,
            role,
            account_status
        )
        VALUES (?, ?, ?, ?, 'customer', 'active')`,
        [
            full_name,
            email,
            phone_number,
            password_hash
        ]
    );

    return getUserById(result.insertId);
};

// Retrieve a user without exposing the password hash.
export const getUserById = async (userId) => {
    const [rows] = await db.execute(
        `SELECT
            user_id,
            full_name,
            email,
            phone_number,
            role,
            account_status,
            created_at
         FROM users
         WHERE user_id = ?
         LIMIT 1`,
        [userId]
    );

    return rows[0] || null;
};