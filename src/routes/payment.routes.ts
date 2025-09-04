import { Router } from 'express';
import { asyncHandler } from '../utils/http.js';
import { createPaypalOrder, capturePaypalOrder } from '../controllers/payment.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/paypal/create', authenticate, asyncHandler(createPaypalOrder));
router.post('/paypal/capture/:orderId', authenticate, asyncHandler(capturePaypalOrder));

export default router;
