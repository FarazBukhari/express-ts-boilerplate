import jwt from 'jsonwebtoken';
import { env } from '../config/index.js';
import type { Role } from '../utils/roles.js';

export function signToken(user: { id: string; role: Role }): string {
    return jwt.sign(
        {
            role: user.role,
            sub: user.id,
        },
        env.JWT_SECRET,
        {
            expiresIn: env.JWT_EXPIRES_IN,
        } as jwt.SignOptions
    );
}

export function toPublicUser(user: any) {
    const { _id, email, name, role, isActive, lastLoginAt, createdAt, updatedAt } = user;
    return {
        id: _id.toString(),
        email,
        name,
        role,
        isActive,
        lastLoginAt,
        createdAt,
        updatedAt,
    };
}
