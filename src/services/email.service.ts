import nodemailer from 'nodemailer';
import { env } from '../config/index.js';
import { SESClient } from '@aws-sdk/client-ses';

let transporter: nodemailer.Transporter;

if (env.SES_REGION) {
    const ses = new SESClient({ region: env.SES_REGION });
    transporter = nodemailer.createTransport({
        SES: { ses, aws: { SES: ses } } as any,
    });
} else {
    transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    });
}

export async function sendEmail(to: string, subject: string, html: string) {
    await transporter.sendMail({ from: env.EMAIL_FROM, to, subject, html });
}
