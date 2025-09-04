// src/services/paypal.service.ts
import { Client, Environment, OrdersController, CheckoutPaymentIntent, ApiError, LogLevel } from '@paypal/paypal-server-sdk';
import { env } from '../config/index.js';

const client = new Client({
    clientCredentialsAuthCredentials: {
        oAuthClientId: env.PAYPAL_CLIENT_ID!,
        oAuthClientSecret: env.PAYPAL_CLIENT_SECRET!,
    },
    environment: env.PAYPAL_ENV === 'live' ? Environment.Production : Environment.Sandbox,
    timeout: 0,
    logging: {
        logLevel: LogLevel.Info,
        logRequest: {
            logBody: true,
        },
        logResponse: {
            logHeaders: true,
        },
    },
});

const orders = new OrdersController(client);

export async function createOrder(total: string, currency = 'USD') {
    const payload = {
        body: {
            intent: CheckoutPaymentIntent.Capture,
            purchaseUnits: [{ amount: { currencyCode: currency, value: total } }],
        },
        // optional header to minimize response size:
        prefer: 'return=minimal' as const,
    };

    try {
        const { body } = await orders.createOrder(payload);
        return JSON.parse(body.toString());
    } catch (err) {
        if (err instanceof ApiError) throw new Error(err.message);
        throw err;
    }
}

export async function captureOrder(orderId: string) {
    try {
        const { body } = await orders.captureOrder({ id: orderId });
        return JSON.parse(body.toString());
    } catch (err) {
        if (err instanceof ApiError) throw new Error(err.message);
        throw err;
    }
}
