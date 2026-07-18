import express from 'express';
import { authenticate } from '../../../middleware/auth.middleware.js';
import * as dashboardController from '../controller/dashboard.controller.js';

const router = express.Router();

router.use(authenticate);

router.get('/summary', dashboardController.getSummary);
router.get('/charts/outstanding', dashboardController.getOutstandingTrend);
router.get('/charts/sales', dashboardController.getSalesCharts);
router.get('/charts/trust-levels', dashboardController.getTrustLevels);
router.get('/top-debtors', dashboardController.getTopDebtors);
router.get('/activities', dashboardController.getActivities);
router.get('/alerts', dashboardController.getAlerts);

export default router;
