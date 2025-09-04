import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import session from 'express-session';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/index.js';
import { swaggerSpec } from './config/swagger.js';
import { requestLogger } from './middleware/requestLogger.js';
import { i18nMiddleware } from './middleware/i18n.js';
import { performanceMonitoring, requestTimeout } from './middleware/performance.js';
import { securityHeaders, requestId, suspiciousActivityDetector } from './middleware/security.js';
import routes from './routes/index.js';
import passport from './services/google.oauth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { databaseService } from './services/database.service.js';
import { successResponse } from './utils/response.js';
import type { HealthCheckResponse } from './types/index.js';

const app = express();

// Security middleware
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                scriptSrc: ["'self'"],
                imgSrc: ["'self'", 'data:', 'https:'],
            },
        },
    })
);
app.use(
    cors({
        origin: env.FRONTEND_URL || (env.CORS_ORIGIN?.split(',') as any) || true,
        credentials: true,
    })
);
app.use(requestId);
app.use(securityHeaders);
app.use(suspiciousActivityDetector);

// Performance monitoring
app.use(performanceMonitoring);
app.use(requestTimeout(30000)); // 30 second timeout

// Logging and i18n
app.use(requestLogger);
app.use(i18nMiddleware);

app.use(
    session({
        secret: env.JWT_SECRET,
        resave: false,
        saveUninitialized: false,
    })
);
app.use(passport.initialize());

// ⬇️ IMPORTANT: scope body parsing to /api (AFTER AdminJS will be mounted)
app.use('/api', express.json({ limit: '2mb' }), express.urlencoded({ extended: true }), routes);

// API Documentation
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
        explorer: true,
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'Express TS Boilerplate API',
    })
);

// Health check
app.get('/health', async (req, res) => {
    const dbStatus = databaseService.getStatus();
    const isHealthy = await databaseService.healthCheck();
    const healthResponse: HealthCheckResponse = {
        status: isHealthy ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: dbStatus,
        version: process.env.npm_package_version || '1.0.0',
    };
    const statusCode = isHealthy ? 200 : 503;
    return successResponse(res, healthResponse, 'Health check completed', statusCode);
});

// Swagger JSON endpoint
app.get('/api-docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

// Errors
app.use(errorHandler);

export default app;
