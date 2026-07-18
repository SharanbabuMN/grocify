import express from 'express';
import * as creditSaleController from '../controller/creditSale.controller.js';
import { validate } from '../../../middleware/validate.middleware.js';
import { authenticate, authorize } from '../../../middleware/auth.middleware.js';
import { createCreditSaleSchema, reverseCreditSaleSchema } from '../validation/creditSale.validation.js';

const router = express.Router();

router.use(authenticate);

// GET /api/v1/credit-sales/customer/:customerId/summary
// Returns customer credit summary (balance, limit, buffer, available)
router.get(
  '/customer/:customerId/summary',
  authorize('CREDIT_SALE_VIEW'),
  creditSaleController.getCustomerCreditSummary
);

// POST /api/v1/credit-sales
router.post(
  '/',
  authorize('CREDIT_SALE_CREATE'),
  validate(createCreditSaleSchema),
  creditSaleController.createCreditSale
);

// GET /api/v1/credit-sales
router.get(
  '/',
  authorize('CREDIT_SALE_VIEW'),
  creditSaleController.getCreditSales
);

// GET /api/v1/credit-sales/:id
router.get(
  '/:id',
  authorize('CREDIT_SALE_VIEW'),
  creditSaleController.getCreditSaleById
);

// POST /api/v1/credit-sales/:id/reverse
router.post(
  '/:id/reverse',
  authorize('CREDIT_SALE_REVERSE'),
  validate(reverseCreditSaleSchema),
  creditSaleController.reverseCreditSale
);

export default router;
