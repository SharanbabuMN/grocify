import express from 'express';
import * as paymentController from '../controller/payment.controller.js';
import { validate } from '../../../middleware/validate.middleware.js';
import { authenticate, authorize } from '../../../middleware/auth.middleware.js';
import { createPaymentSchema, refundPaymentSchema, generatePaypalLinkSchema } from '../validation/payment.validation.js';

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  authorize('PAYMENT_CREATE'),
  validate(createPaymentSchema),
  paymentController.createManualPayment
);

router.get(
  '/',
  authorize('PAYMENT_VIEW'),
  paymentController.getPayments
);

router.get(
  '/:id',
  authorize('PAYMENT_VIEW'),
  paymentController.getPaymentById
);

router.post(
  '/:id/refund',
  authorize('PAYMENT_REFUND'),
  validate(refundPaymentSchema),
  paymentController.refundPayment
);

router.post(
  '/:customerId/paypal-link',
  authorize('PAYMENT_CREATE'),
  validate(generatePaypalLinkSchema),
  paymentController.generatePaypalLink
);

export default router;
