import { Router } from 'express';
import { successResponse } from '../utils/response.js';
import { metricsService } from '../services/metrics.service.js';
import { databaseService } from '../services/database.service.js';
import type { Request, Response } from 'express';

const router = Router();

/**
 * @swagger
 * /api/docs/metrics:
 *   get:
 *     summary: Get application metrics
 *     tags: [Documentation]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Application metrics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   additionalProperties: true
 */
router.get('/metrics', (req: Request, res: Response) => {
    const metrics = metricsService.export();
    return successResponse(res, metrics, 'Metrics retrieved successfully');
});

/**
 * @swagger
 * /api/docs/health:
 *   get:
 *     summary: Detailed health check
 *     tags: [Documentation]
 *     responses:
 *       200:
 *         description: Detailed health information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       enum: [healthy, unhealthy]
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *                     uptime:
 *                       type: number
 *                     database:
 *                       type: object
 *                       properties:
 *                         mongodb:
 *                           type: string
 *                           enum: [connected, disconnected, error]
 *                         mysql:
 *                           type: string
 *                           enum: [connected, disconnected, error]
 *                     version:
 *                       type: string
 *                     environment:
 *                       type: string
 *                     memory:
 *                       type: object
 *                       properties:
 *                         used:
 *                           type: number
 *                         total:
 *                           type: number
 *                         percentage:
 *                           type: number
 */
router.get('/health', async (req: Request, res: Response) => {
    const dbStatus = databaseService.getStatus();
    const isHealthy = await databaseService.healthCheck();
    const memoryUsage = process.memoryUsage();

    const healthData = {
        status: isHealthy ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: dbStatus,
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        memory: {
            used: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
            total: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
            percentage: Math.round((memoryUsage.heapUsed / memoryUsage.heapTotal) * 100),
        },
        cpu: {
            loadAverage: process.platform !== 'win32' ? require('os').loadavg() : [0, 0, 0],
            cpuCount: require('os').cpus().length,
        },
    };

    const statusCode = isHealthy ? 200 : 503;
    return successResponse(res, healthData, 'Health check completed', statusCode);
});

/**
 * @swagger
 * /api/docs/info:
 *   get:
 *     summary: Get API information
 *     tags: [Documentation]
 *     responses:
 *       200:
 *         description: API information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                     version:
 *                       type: string
 *                     description:
 *                       type: string
 *                     environment:
 *                       type: string
 *                     documentation:
 *                       type: string
 *                     endpoints:
 *                       type: object
 */
router.get('/info', (req: Request, res: Response) => {
    const info = {
        name: 'Express TypeScript API',
        version: process.env.npm_package_version || '1.0.0',
        description: 'A comprehensive Express.js API with TypeScript, MongoDB, MySQL, and authentication',
        environment: process.env.NODE_ENV || 'development',
        documentation: `${req.protocol}://${req.get('host')}/api-docs`,
        endpoints: {
            health: '/health',
            documentation: '/api-docs',
            authentication: '/api/auth',
            files: '/api/files',
            metrics: '/api/docs/metrics',
        },
        features: [
            'JWT Authentication',
            'Google OAuth',
            'File Upload (S3)',
            'MongoDB & MySQL Support',
            'Request Validation',
            'Error Handling',
            'Rate Limiting',
            'Internationalization',
            'Comprehensive Logging',
            'API Documentation',
            'Health Monitoring',
            'Performance Metrics',
        ],
    };

    return successResponse(res, info, 'API information retrieved successfully');
});

export default router;
