// Test for auth service
import { describe, it, expect } from '@jest/globals';
import { signToken, toPublicUser } from '../../src/services/auth.service.js';

describe('Auth Service', () => {
    describe('signToken', () => {
        it('should create a JWT token', () => {
            const user = { id: '123', role: 'user' as const };

            const token = signToken(user);

            expect(typeof token).toBe('string');
            expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
        });
    });

    describe('toPublicUser', () => {
        it('should convert user to public format', () => {
            const user = {
                _id: '507f1f77bcf86cd799439011',
                email: 'test@example.com',
                name: 'Test User',
                role: 'user',
                password: 'hashedpassword',
                createdAt: new Date(),
            };

            const publicUser = toPublicUser(user);

            expect(publicUser).toEqual({
                id: '507f1f77bcf86cd799439011',
                email: 'test@example.com',
                name: 'Test User',
                role: 'user',
            });
            expect(publicUser).not.toHaveProperty('password');
            expect(publicUser).not.toHaveProperty('_id');
        });
    });
});
