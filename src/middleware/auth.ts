import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/index.js';
import { Roles, Role } from '../utils/roles.js';
import { User } from '../models/mongo/User.js';

export interface AuthRequest extends Request {
    // user property is now defined globally in types/express.d.ts
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ message: 'Missing Authorization header' });
    const token = header.replace('Bearer ', '');
    try {
        const payload = jwt.verify(token, env.JWT_SECRET) as any;
        req.user = { id: payload.sub, role: payload.role };
        return next();
    } catch {
        return res.status(401).json({ message: 'Invalid token' });
    }
}

export function authorize(...allowed: Role[]) {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
        if (!allowed.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
        next();
    };
}

// (Optional) helper to ensure current user still exists (e.g., revoked)
export async function ensureActiveUser(req: AuthRequest, res: Response, next: NextFunction) {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const user = await User.findById(req.user.id).lean();
    if (!user) return res.status(401).json({ message: 'User not found' });
    next();
}
