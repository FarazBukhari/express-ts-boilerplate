import { pinoHttp } from 'pino-http';
import { logger } from '../config/logger.js';
import type { Request, Response } from 'express';

export const requestLogger = pinoHttp({
    logger,
    customLogLevel(_req: Request, res: Response, err?: Error) {
        if (err || res.statusCode >= 500) return 'error';
        if (res.statusCode >= 400) return 'warn';
        return 'info';
    },
    customSuccessMessage(req: Request, res: Response) {
        return `${req.method} ${req.url} -> ${res.statusCode}`;
    },
    customErrorMessage(req: Request, res: Response, err?: Error) {
        return `${req.method} ${req.url} -> ${res.statusCode}: ${err?.message ?? 'error'}`;
    },
    autoLogging: {
        ignore: (req: Request) =>
            req.url.startsWith('/admin/frontend/') || req.url.startsWith('/favicon') || req.url.startsWith('/.well-known/'),
    },
    serializers: {
        req(req: Request) {
            return { method: req.method, url: req.url, id: (req as any).id };
        },
        res(res: Response) {
            return { statusCode: res.statusCode };
        },
    },
});
