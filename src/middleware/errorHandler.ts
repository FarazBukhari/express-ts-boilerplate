import type { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger.js';
import { AppError } from '../utils/errors.js';
import { errorResponse } from '../utils/response.js';
import { isProd } from '../config/index.js';

export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
    // Log error details
    logger.error(
        {
            err,
            req: {
                method: req.method,
                url: req.url,
                headers: req.headers,
                body: req.body,
            },
        },
        err.message || 'Unhandled error'
    );

    // Handle known application errors
    if (err instanceof AppError) {
        return errorResponse(res, err.name, err.message, err.statusCode);
    }

    // Handle Mongoose validation errors
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors)
            .map((val: any) => val.message)
            .join(', ');
        return errorResponse(res, 'VALIDATION_ERROR', message, 400);
    }

    // Handle Mongoose duplicate key errors
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return errorResponse(res, 'DUPLICATE_ERROR', `${field} already exists`, 409);
    }

    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        return errorResponse(res, 'INVALID_TOKEN', 'Invalid token', 401);
    }

    if (err.name === 'TokenExpiredError') {
        return errorResponse(res, 'TOKEN_EXPIRED', 'Token expired', 401);
    }

    // Handle Sequelize errors
    if (err.name === 'SequelizeValidationError') {
        const message = err.errors.map((e: any) => e.message).join(', ');
        return errorResponse(res, 'VALIDATION_ERROR', message, 400);
    }

    if (err.name === 'SequelizeUniqueConstraintError') {
        const field = err.errors[0]?.path || 'field';
        return errorResponse(res, 'DUPLICATE_ERROR', `${field} already exists`, 409);
    }

    // Default server error
    const message = isProd ? 'Internal server error' : err.message || 'Server error';
    const details = isProd ? undefined : err.stack;

    return errorResponse(res, 'INTERNAL_ERROR', message, 500, details);
}
