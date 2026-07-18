import express from 'express';
import * as ledgerController from '../controller/ledger.controller.js';
import { authenticate, authorize } from '../../../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

// Account-specific routes
router.get('/accounts/:customerId', authorize('ACCOUNT_VIEW'), ledgerController.getAccount);
router.get('/accounts/:customerId/ledger', authorize('LEDGER_VIEW'), ledgerController.getLedger);

// Global ledger entry route
router.get('/ledger/:entryId', authorize('LEDGER_VIEW'), ledgerController.getLedgerEntry);

export default router;
