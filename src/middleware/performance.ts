import type { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger.js';

export interface PerformanceMetrics {
    duration: number;
    method: string;
    url: string;
    statusCode: number;
    userAgent?: string;
    ip: string;
}

export const performanceMonitoring = (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();

    // Override res.end to capture metrics
    const originalEnd = res.end;
    res.end = function (chunk?: any, encoding?: any) {
        const duration = Date.now() - startTime;

        const metrics: PerformanceMetrics = {
            duration,
            method: req.method,
            url: req.originalUrl,
            statusCode: res.statusCode,
            userAgent: req.get('User-Agent'),
            ip: req.ip || req.connection.remoteAddress || 'unknown',
        };

        // Log slow requests (> 1 second)
        if (duration > 1000) {
            logger.warn({ metrics }, 'Slow request detected');
        }

        // Log error responses
        if (res.statusCode >= 400) {
            logger.warn({ metrics }, 'Error response');
        }

        // Log all requests in debug mode
        logger.debug({ metrics }, 'Request completed');

        // Call original end method
        return originalEnd.call(this, chunk, encoding);
    };

    next();
};

export const requestTimeout = (timeoutMs: number = 30000) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const timeout = setTimeout(() => {
            if (!res.headersSent) {
                logger.error(`Request timeout: ${req.method} ${req.originalUrl}`);
                res.status(408).json({
                    success: false,
                    error: 'Request timeout',
                    message: 'The request took too long to process',
                    statusCode: 408,
                    timestamp: new Date().toISOString(),
                    path: req.originalUrl,
                });
            }
        }, timeoutMs);

        // Clear timeout when response is sent
        res.on('finish', () => {
            clearTimeout(timeout);
        });

        next();
    };
};
