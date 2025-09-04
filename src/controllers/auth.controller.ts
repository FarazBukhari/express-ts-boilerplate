import bcrypt from 'bcryptjs';
import passport from 'passport';
import type { AuthRequest } from '../utils/http.js';
import type { Response } from 'express';
import { User } from '../models/mongo/User.js';
import { signToken, toPublicUser } from '../services/auth.service.js';
import { sendEmail } from '../services/email.service.js';
import { i18next } from '../middleware/i18n.js';
import { successResponse, createdResponse } from '../utils/response.js';
import { ConflictError, AuthenticationError, NotFoundError } from '../utils/errors.js';
import type { AuthResponse } from '../types/auth.js';
import { Role } from '../utils/roles.js';

export const register = async (req: AuthRequest, res: Response) => {
    const { email, password, name } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
        throw new ConflictError('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
        email,
        password: hashedPassword,
        name,
        role: Role.USER,
    });

    // Send welcome email
    try {
        await sendEmail(email, 'Welcome!', `<p>${i18next.t('welcome')}</p>`);
    } catch (error) {
        // Log email error but don't fail registration
        console.error('Failed to send welcome email:', error);
    }

    const token = signToken({ id: user._id.toString(), role: user.role });
    const authResponse: AuthResponse = {
        user: toPublicUser(user),
        token,
    };

    return createdResponse(res, authResponse, i18next.t('auth.register_success'));
};

export const login = async (req: AuthRequest, res: Response) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email, isActive: true }).select('+password');
    if (!user) {
        throw new AuthenticationError('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
        throw new AuthenticationError('Invalid credentials');
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    const token = signToken({ id: user._id.toString(), role: user.role });
    const authResponse: AuthResponse = {
        user: toPublicUser(user),
        token,
    };

    return successResponse(res, authResponse, i18next.t('auth.login_success'));
};

export const me = async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    if (!userId) {
        throw new AuthenticationError('User not authenticated');
    }

    const user = await User.findById(userId);
    if (!user || !user.isActive) {
        throw new NotFoundError('User not found');
    }

    return successResponse(res, toPublicUser(user));
};

export const googleAuth = passport.authenticate('google', {
    scope: ['profile', 'email'],
});

export const googleCallback = passport.authenticate('google', {
    failureRedirect: '/login',
    successRedirect: '/',
});
