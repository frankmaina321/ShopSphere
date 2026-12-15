
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import {
    findUserByEmail,
    createUser,
    getUserById
} from '../models/authModel.js';

const SALT_ROUNDS = 12;

// Validate customer registration data.
const validateRegistrationData = (data) => {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Invalid registration data.';
    }

    const { full_name, email, phone_number, password } = data;

    if (typeof full_name !== 'string' || !full_name.trim()) {
        return 'Full name is required.';
    }

    if (full_name.trim().length > 120) {
        return 'Full name cannot exceed 120 characters.';
    }

    if (
        typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return 'A valid email address is required.';
    }

    if (email.trim().length > 254) {
        return 'Email address cannot exceed 254 characters.';
    }

    if (
        phone_number !== undefined &&
        phone_number !== null &&
        (
            typeof phone_number !== 'string' ||
            phone_number.trim().length > 20
        )
    ) {
        return 'Phone number must be valid text with a maximum of 20 characters.';
    }

    if (
        typeof password !== 'string' ||
        password.length < 12 ||
        password.length > 128
    ) {
        return 'Password must contain between 12 and 128 characters.';
    }

    return null;
};

// Validate login data.
const validateLoginData = (data) => {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Invalid login data.';
    }

    const { email, password } = data;

    if (
        typeof email !== 'string' ||
        !email.trim() ||
        email.length > 254
    ) {
        return 'A valid email address is required.';
    }

    if (
        typeof password !== 'string' ||
        !password ||
        password.length > 128
    ) {
        return 'Password is required.';
    }

    return null;
};

// Safely create an authentication token.
const generateToken = (user) => {
    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 64) {
        throw new Error('JWT_SECRET is missing or too short.');
    }

    return jwt.sign(
        {
            userId: String(user.user_id),
            role: user.role
        },
        secret,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d',
            issuer: 'shopsphere-api',
            audience: 'shopsphere-client'
        }
    );
};

// POST /api/auth/register
export const registerUser = async (req, res) => {
    try {
        const data = req.body || {};
        const validationError = validateRegistrationData(data);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const full_name = data.full_name.trim();
        const email = data.email.trim().toLowerCase();
        const phone_number =
            typeof data.phone_number === 'string' &&
            data.phone_number.trim()
                ? data.phone_number.trim()
                : null;

        const existingUser = await findUserByEmail(email);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email address already exists.'
            });
        }

        const password_hash = await bcrypt.hash(
            data.password,
            SALT_ROUNDS
        );

        const user = await createUser({
            full_name,
            email,
            phone_number,
            password_hash
        });

        if (!user) {
            throw new Error('Unable to retrieve the registered account.');
        }

        const token = generateToken(user);

        return res.status(201).json({
            success: true,
            message: 'Account registered successfully.',
            token,
            user
        });
    } catch (error) {
        console.error('Registration error:', {
            code: error.code || null,
            message: error.message
        });

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'An account with this email address already exists.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Unable to register your account.'
        });
    }
};

// POST /api/auth/login
export const loginUser = async (req, res) => {
    try {
        const data = req.body || {};
        const validationError = validateLoginData(data);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const email = data.email.trim().toLowerCase();
        const user = await findUserByEmail(email);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        if (user.account_status !== 'active') {
            return res.status(403).json({
                success: false,
                message: 'This account is currently unavailable.'
            });
        }

        const passwordMatches = await bcrypt.compare(
            data.password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const token = generateToken(user);

        const safeUser = {
            user_id: user.user_id,
            full_name: user.full_name,
            email: user.email,
            phone_number: user.phone_number,
            role: user.role,
            account_status: user.account_status,
            created_at: user.created_at
        };

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            token,
            user: safeUser
        });
    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to log in.'
        });
    }
};

// GET /api/auth/me
// Retrieve the currently authenticated user's details.
export const getCurrentUser = async (req, res) => {
    try {
        const user = await getUserById(req.user.userId);

        if (!user || user.account_status !== 'active') {
            return res.status(401).json({
                success: false,
                message: 'Your account is unavailable.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'User retrieved successfully.',
            user
        });
    } catch (error) {
        console.error('Current user error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve your account.'
        });
    }
};
