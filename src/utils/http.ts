import type { Request, RequestHandler, Response, NextFunction } from 'express';
import type { AuthRequest } from '../middleware/auth.js';

// Export AuthRequest type for use in other files
export type { AuthRequest };

export const asyncHandler = (fn: Function): RequestHandler => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

// Typed version for AuthRequest handlers
export const asyncAuthHandler = (fn: (req: AuthRequest, res: Response, next: NextFunction) => Promise<any>) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
