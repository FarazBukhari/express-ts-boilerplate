import AdminJS from 'adminjs';
import AdminJSExpress from '@adminjs/express';
import * as AdminJSMongoose from '@adminjs/mongoose';
import * as AdminJSSequelize from '@adminjs/sequelize';
import helmet from 'helmet';
import { User } from '../models/mongo/User.js';
// import { sequelize } from '../config/db/sequelize.js'
import { Payment } from '../models/mysql/Payment.js';
import { env } from '../config/index.js';

AdminJS.registerAdapter(AdminJSMongoose);
AdminJS.registerAdapter(AdminJSSequelize);

export async function mountAdmin(app: import('express').Express) {
    // Build resources array based on what's available
    const resources: any[] = [
        {
            resource: User,
            options: {
                properties: {
                    password: {
                        isVisible: { list: false, filter: false, show: false, edit: true },
                    },
                },
            },
        },
    ];

    // Only add Payment resource if MySQL is configured
    if (Payment.sequelize) {
        resources.push({ resource: Payment });
    }

    const admin = new AdminJS({
        rootPath: '/admin',
        databases: [],
        resources,
    });

    const adminCsp = helmet({
        contentSecurityPolicy: {
            useDefaults: true,
            directives: {
                'default-src': ["'self'"],
                'base-uri': ["'self'"],
                'frame-ancestors': ["'self'"],
                'img-src': ["'self'", 'data:'],
                'font-src': ["'self'", 'https:', 'data:'],
                'style-src': ["'self'", 'https:', "'unsafe-inline'"],
                // AdminJS login uses a tiny inline script; allow it just here:
                'script-src': ["'self'", "'unsafe-inline'"],
                // If you fetch APIs from same origin only:
                // "connect-src": ["'self'"],
            },
        },
    });

    app.use(admin.options.rootPath, adminCsp);

    const router = AdminJSExpress.buildAuthenticatedRouter(admin, {
        authenticate: async (email, password) => {
            if (email === env.ADMIN_EMAIL && password === env.ADMIN_PASSWORD) return { email };
            return null;
        },
        cookiePassword: env.JWT_SECRET,
    });

    app.use(admin.options.rootPath, router);
}
