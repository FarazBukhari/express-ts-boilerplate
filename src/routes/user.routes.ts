import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '../utils/roles.js';
import { successResponse } from '../utils/response.js';
import type { AuthRequest } from '../utils/http.js';
import type { Response } from 'express';

const router = Router();

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 */
router.get('/profile', authenticate, (req: AuthRequest, res: Response) => {
    return successResponse(res, { user: req.user }, 'Profile retrieved successfully');
});

/**
 * @swagger
 * /api/users/admin-only:
 *   get:
 *     summary: Admin only endpoint
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin access granted
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get('/admin-only', authenticate, authorize(Role.ADMIN), (req: AuthRequest, res: Response) => {
    return successResponse(res, { secret: 'you are admin' }, 'Admin access granted');
});

export default router;
