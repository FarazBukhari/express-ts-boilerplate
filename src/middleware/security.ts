import type { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger.js';
import { ValidationError } from '../utils/errors.js';

// Content Security Policy middleware
export const contentSecurityPolicy = (req: Request, res: Response, next: NextFunction) => {
    res.setHeader(
        'Content-Security-Policy',
        [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: https:",
            "font-src 'self'",
            "connect-src 'self'",
            "frame-ancestors 'none'",
        ].join('; ')
    );

    next();
};

// Request size limiter
export const requestSizeLimiter = (maxSize: number = 10 * 1024 * 1024) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const contentLength = parseInt(req.get('content-length') || '0', 10);

        if (contentLength > maxSize) {
            logger.warn(
                {
                    ip: req.ip,
                    url: req.originalUrl,
                    userAgent: req.get('User-Agent'),
                    contentLength,
                },
                `Request size limit exceeded: ${contentLength} bytes`
            );

            throw new ValidationError(`Request size limit exceeded. Maximum allowed: ${maxSize} bytes`);
        }

        next();
    };
};

// IP whitelist middleware
export const ipWhitelist = (allowedIPs: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const clientIP = req.ip || req.connection.remoteAddress || 'unknown';

        if (!allowedIPs.includes(clientIP)) {
            logger.warn(
                {
                    clientIP,
                    url: req.originalUrl,
                    userAgent: req.get('User-Agent'),
                },
                `Access denied for IP: ${clientIP}`
            );

            return res.status(403).json({
                success: false,
                error: 'Access denied',
                message: 'Your IP address is not allowed to access this resource',
                statusCode: 403,
                timestamp: new Date().toISOString(),
                path: req.originalUrl,
            });
        }

        next();
    };
};

// Request ID middleware for tracing
export const requestId = (req: Request, res: Response, next: NextFunction) => {
    const requestId = req.get('X-Request-ID') || req.get('X-Correlation-ID') || Math.random().toString(36).substring(2, 15);

    req.headers['x-request-id'] = requestId;
    res.setHeader('X-Request-ID', requestId);

    next();
};

// Security headers middleware
export const securityHeaders = (req: Request, res: Response, next: NextFunction) => {
    // Prevent clickjacking
    res.setHeader('X-Frame-Options', 'DENY');

    // Prevent MIME type sniffing
    res.setHeader('X-Content-Type-Options', 'nosniff');

    // Enable XSS protection
    res.setHeader('X-XSS-Protection', '1; mode=block');

    // Referrer policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Permissions policy
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

    next();
};

// Suspicious activity detector
export const suspiciousActivityDetector = (req: Request, res: Response, next: NextFunction) => {
    const suspiciousPatterns = [
        /\.\./, // Path traversal
        /<script/i, // XSS attempts
        /union.*select/i, // SQL injection
        /javascript:/i, // JavaScript injection
        /vbscript:/i, // VBScript injection
        /onload=/i, // Event handler injection
        /onerror=/i, // Error handler injection
    ];

    const checkString = `${req.originalUrl} ${JSON.stringify(req.query)} ${JSON.stringify(req.body)}`;

    for (const pattern of suspiciousPatterns) {
        if (pattern.test(checkString)) {
            logger.warn(
                {
                    ip: req.ip,
                    url: req.originalUrl,
                    userAgent: req.get('User-Agent'),
                    pattern: pattern.toString(),
                    requestData: {
                        query: req.query,
                        body: req.body,
                    },
                },
                'Suspicious activity detected'
            );

            return res.status(400).json({
                success: false,
                error: 'Bad request',
                message: 'Request contains suspicious content',
                statusCode: 400,
                timestamp: new Date().toISOString(),
                path: req.originalUrl,
            });
        }
    }

    next();
};
