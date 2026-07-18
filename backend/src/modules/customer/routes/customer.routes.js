import express from 'express';
import * as customerController from '../controller/customer.controller.js';
import { authenticate, authorize } from '../../../middleware/auth.middleware.js';
import { validate } from '../../../middleware/validate.middleware.js';
import * as customerValidation from '../validation/customer.validation.js';

const router = express.Router();

// All customer routes require authentication
router.use(authenticate);

// Get list of customers (Search/Pagination)
router.get(
  '/',
  authorize('CUSTOMER_VIEW'),
  customerController.getCustomers
);

// Get single customer profile
router.get(
  '/:id',
  authorize('CUSTOMER_VIEW'),
  customerController.getCustomerById
);

// Create new customer
router.post(
  '/',
  authorize('CUSTOMER_CREATE'),
  validate(customerValidation.createCustomerSchema),
  customerController.createCustomer
);

// Update customer details
router.put(
  '/:id',
  authorize('CUSTOMER_UPDATE'),
  validate(customerValidation.updateCustomerSchema),
  customerController.updateCustomer
);

// Update customer status
router.patch(
  '/:id/status',
  authorize('CUSTOMER_UPDATE'),
  validate(customerValidation.updateStatusSchema),
  customerController.updateStatus
);

// Soft delete customer
router.delete(
  '/:id',
  authorize('CUSTOMER_DELETE'),
  customerController.deleteCustomer
);

export default router;
