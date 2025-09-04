import { Role } from '../utils/roles.js';

export interface JWTPayload {
    role: Role;
    sub: string;
    iat: number;
    exp: number;
}

export interface AuthUser {
    id: string;
    role: Role;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    name: string;
}

export interface AuthResponse {
    user: {
        id: string;
        email: string;
        name: string;
        role: Role;
        isActive?: boolean;
        lastLoginAt?: Date;
        createdAt: Date;
        updatedAt: Date;
    };
    token: string;
}
