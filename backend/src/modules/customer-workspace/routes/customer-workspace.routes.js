import express from 'express';
import * as workspaceController from '../controller/customer-workspace.controller.js';
import { authenticate, authorize } from '../../../middleware/auth.middleware.js';

const router = express.Router();

router.get(
  '/:id/workspace',
  authenticate,
  authorize('CUSTOMER_VIEW'),
  workspaceController.getCustomerWorkspace
);

router.get(
  '/:id/ledger',
  authenticate,
  authorize('CUSTOMER_VIEW'),
  workspaceController.getLedger
);

router.get(
  '/:id/invoices',
  authenticate,
  authorize('CUSTOMER_VIEW'),
  workspaceController.getInvoices
);

router.get(
  '/:id/payments',
  authenticate,
  authorize('CUSTOMER_VIEW'),
  workspaceController.getPayments
);

export default router;
