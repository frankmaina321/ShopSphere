
import express from 'express';

import { getDashboard } from '../controllers/dashboardController.js';

import {
    protect,
    adminOnly
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Only authenticated administrators can access dashboard statistics.
router.use(protect, adminOnly);

router.get('/', getDashboard);

export default router;
