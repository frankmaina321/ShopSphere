
import jwt from 'jsonwebtoken';

// Verify the JWT supplied by the client.
export const protect = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // Require a Bearer token.
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required.'
            });
        }

        const token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required.'
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is not configured.');

            return res.status(500).json({
                success: false,
                message: 'Authentication service is unavailable.'
            });
        }

        // Verify signature, expiry, issuer and audience.
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            issuer: 'shopsphere-api',
            audience: 'shopsphere-client'
        });

        // Attach verified identity to the request.
        req.user = {
            userId: decoded.userId,
            role: decoded.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired authentication token.'
        });
    }
};

// Restrict routes to administrator accounts.
export const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Administrator access required.'
        });
    }

    next();
};
