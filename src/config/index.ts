import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().default(3000),
    BASE_URL: z.string().default('http://localhost:3000'),
    FRONTEND_URL: z.string().url().optional(),

    LOG_LEVEL: z.string().default('info'),
    CORS_ORIGIN: z.string().optional(),

    MONGODB_URI: z.string().optional(),
    MYSQL_HOST: z.string().optional(),
    MYSQL_PORT: z.coerce.number().default(3306),
    MYSQL_DB: z.string().optional(),
    MYSQL_USER: z.string().optional(),
    MYSQL_PASSWORD: z.string().optional(),

    JWT_SECRET: z.string(),
    JWT_EXPIRES_IN: z.string().default('7d'),
    SESSION_SECRET: z.string(),

    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    GOOGLE_CALLBACK_URL: z.string().optional(),

    AWS_REGION: z.string().default('us-east-1'),
    AWS_ACCESS_KEY_ID: z.string().optional(),
    AWS_SECRET_ACCESS_KEY: z.string().optional(),
    AWS_S3_BUCKET: z.string(),

    EMAIL_FROM: z.string().default('no-reply@example.com'),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().optional(),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    SES_REGION: z.string().optional(),

    ADMIN_EMAIL: z.string().default('admin@example.com'),
    ADMIN_PASSWORD: z.string().default('Admin123!'),

    PAYPAL_CLIENT_ID: z.string().optional(),
    PAYPAL_CLIENT_SECRET: z.string().optional(),
    PAYPAL_ENV: z.enum(['sandbox', 'live']).default('sandbox'),
});

export const env = envSchema.parse(process.env);
export const isProd = env.NODE_ENV === 'production';
