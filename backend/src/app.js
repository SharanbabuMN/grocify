import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';

import authRoutes from './modules/auth/routes/auth.routes.js';
import trustLevelRoutes from './modules/trust-level/routes/trust-level.routes.js';
import systemRoutes from './modules/system/routes/system.routes.js';
import customerRoutes from './modules/customer/routes/customer.routes.js';
import customerWorkspaceRoutes from './modules/customer-workspace/routes/customer-workspace.routes.js';
import ledgerRoutes from './modules/ledger/routes/ledger.routes.js';
import creditSaleRoutes from './modules/credit-sale/routes/creditSale.routes.js';
import paymentRoutes from './modules/payment/routes/payment.routes.js';
import collectionRoutes from './modules/collections/routes/collection.routes.js';
import dashboardRoutes from './modules/dashboard/routes/dashboard.routes.js';
import reportsRoutes from './modules/reports/routes/reports.routes.js';
import userRoutes from './modules/user/routes/user.routes.js';
import { initializeScheduler } from './modules/collections/scheduler/collection.scheduler.js';
import { initializeNotificationWorker } from './modules/collections/worker/notification.worker.js';
import { registerEventListeners } from './common/events/eventListeners.js';

const app = express();



// Security and utility middleware
app.use(helmet());
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(morgan('dev'));

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    serverTime: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Module Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/system', systemRoutes);
app.use('/api/v1/trust-levels', trustLevelRoutes);
app.use('/api/v1/customers', customerWorkspaceRoutes);
app.use('/api/v1/customers', customerRoutes);
app.use('/api/v1', ledgerRoutes);
app.use('/api/v1/credit-sales', creditSaleRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/collections', collectionRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/reports', reportsRoutes);
app.use('/api/v1/users', userRoutes);

// Global Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Initialize Start Cron Jobs & Workers
initializeScheduler();
initializeNotificationWorker();

// Register Event Listeners
registerEventListeners();

export default app;
