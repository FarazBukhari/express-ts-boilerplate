// Request validation middleware using Zod
import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ValidationError } from '../utils/errors.js';

export const validate = (schema: z.ZodObject<any>) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = schema.parse({
                body: req.body,
                query: req.query,
                params: req.params,
            });

            req.body = result.body || req.body;
            req.query = result.query || req.query;
            req.params = result.params || req.params;

            next();
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    success: false,
                    error: 'VALIDATION_ERROR',
                    message: 'Invalid request data',
                    details: error.errors,
                });
            }
            next(new ValidationError('Request validation failed'));
        }
    };
};

export const validateBody = (schema: z.ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            req.body = schema.parse(req.body);
            next();
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    success: false,
                    error: 'VALIDATION_ERROR',
                    message: 'Invalid request body',
                    details: error.errors,
                });
            }
            next(new ValidationError('Request validation failed'));
        }
    };
};

export const validateQuery = (schema: z.ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            req.query = schema.parse(req.query);
            next();
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    success: false,
                    error: 'VALIDATION_ERROR',
                    message: 'Invalid query parameters',
                    details: error.errors,
                });
            }
            next(new ValidationError('Query validation failed'));
        }
    };
};

export const validateParams = (schema: z.ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            req.params = schema.parse(req.params);
            next();
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    success: false,
                    error: 'VALIDATION_ERROR',
                    message: 'Invalid route parameters',
                    details: error.errors,
                });
            }
            next(new ValidationError('Parameter validation failed'));
        }
    };
};

// Common validation schemas
export const paginationSchema = z.object({
    page: z
        .string()
        .optional()
        .transform(val => (val ? parseInt(val, 10) : 1)),
    limit: z
        .string()
        .optional()
        .transform(val => (val ? parseInt(val, 10) : 10)),
    sort: z.string().optional(),
    order: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const idParamSchema = z.object({
    id: z.string().min(1, 'ID is required'),
});
