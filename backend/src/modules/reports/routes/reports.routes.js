import express from 'express';
import { authenticate, authorize } from '../../../middleware/auth.middleware.js';
import * as reportsController from '../controller/reports.controller.js';

const router = express.Router();

router.use(authenticate);

router.get('/customer-ledger', reportsController.getCustomerLedger);
router.get('/outstanding', reportsController.getOutstandingCustomers);
router.get('/payments', reportsController.getPayments);
router.get('/credit-sales', reportsController.getCreditSales);
router.get('/collections', reportsController.getCollections);
router.get('/trust-levels', reportsController.getTrustLevels);

// Restrict Audit Report to OWNER
router.get('/audit', authorize('MANAGE_SETTINGS'), reportsController.getAuditLogs);

export default router;
