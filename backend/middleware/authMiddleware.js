
import jwt from 'jsonwebtoken';

// Import the function that retrieves a user from MySQL.
import { getUserById } from '../models/authModel.js';

// Protect routes by verifying the token and checking the current user account.
export const protect = async (req, res, next) => {
    // Read the Authorization header.
    const authHeader = req.headers.authorization;

    // Require a Bearer token.
    if (!authHeader || !/^Bearer\s+\S+$/i.test(authHeader)) {
        return res.status(401).json({
            message: 'Authentication required. Please log in.'
        });
    }

    // Extract the token from the Authorization header.
    const token = authHeader.split(/\s+/)[1];

    // Ensure the JWT secret is configured.
    if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET is not configured.');

        return res.status(500).json({
            message: 'Authentication service is not properly configured.'
        });
    }

    let decoded;

    // Verify the token signature and its standard claims.
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, {
            issuer: 'shopsphere-api',
            audience: 'shopsphere-client'
        });
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired authentication token. Please log in again.'
        });
    }

    // Convert the user ID into a number because MySQL BIGINT
    // values may be represented as strings in the JWT payload.
    const userId = Number(decoded?.userId);

    // Validate the converted user ID.
    if (
        !decoded ||
        typeof decoded !== 'object' ||
        !/^\d+$/.test(String(decoded.userId)) ||
        !Number.isSafeInteger(userId) ||
        userId <= 0
    ) {
        return res.status(401).json({
            message: 'Invalid authentication token.'
        });
    }

    try {
        // Retrieve the latest account information from MySQL.
        const user = await getUserById(userId);

        // Reject tokens belonging to deleted accounts.
        if (!user) {
            return res.status(401).json({
                message: 'Account not found. Please log in again.'
            });
        }

        // Reject suspended or inactive accounts.
        if (user.account_status !== 'active') {
            return res.status(403).json({
                message: 'Your account is not active. Access is denied.'
            });
        }

        // Use the current database role, not the JWT role.
        req.user = {
            userId: user.user_id,
            role: user.role
        };

        // Continue to the requested route.
        next();
    } catch (error) {
        console.error('Authentication database check failed:', error);

        return res.status(500).json({
            message: 'Unable to verify your account at this time.'
        });
    }
};

// Restrict administrator routes to users with the current admin role.
export const adminOnly = (req, res, next) => {
    // Ensure authentication middleware has run.
    if (!req.user) {
        return res.status(401).json({
            message: 'Authentication required.'
        });
    }

    // Check the current database role.
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            message: 'Administrator access required.'
        });
    }

    next();
};
