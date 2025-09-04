// src/controllers/payment.controller.ts
import type { Request, Response } from 'express';
import { createOrder as ppCreate, captureOrder as ppCapture } from '../services/paypal.service.js';
import { Payment } from '../models/mysql/Payment.js';

export const createPaypalOrder = async (req: Request, res: Response) => {
    const { total, currency } = req.body as { total: string; currency?: string };
    const order = await ppCreate(total, currency || 'USD');
    await Payment.create({
        paypalOrderId: order.id,
        amount: parseFloat(total),
        currency: currency || 'USD',
        status: order.status, // e.g., "CREATED"
    });
    res.json(order);
};

export const capturePaypalOrder = async (req: Request, res: Response) => {
    const { orderId } = req.params;
    const result = await ppCapture(orderId);
    await Payment.update({ status: result.status || 'COMPLETED' }, { where: { paypalOrderId: orderId } });
    res.json(result);
};
