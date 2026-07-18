import { z } from 'zod';
import { TRUST_LEVEL_LIMITS } from '../constants/trust-level.constants.js';

export const createTrustLevelSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').trim(),
    description: z.string().trim().optional(),
    creditLimit: z.number().min(TRUST_LEVEL_LIMITS.MIN_CREDIT_LIMIT, `Credit limit must be at least ${TRUST_LEVEL_LIMITS.MIN_CREDIT_LIMIT}`),
    bufferAmount: z.number().min(TRUST_LEVEL_LIMITS.MIN_BUFFER_AMOUNT, `Buffer amount cannot be negative`),
    paymentDeadlineDays: z.number()
      .min(TRUST_LEVEL_LIMITS.MIN_PAYMENT_DEADLINE_DAYS, `Minimum deadline is ${TRUST_LEVEL_LIMITS.MIN_PAYMENT_DEADLINE_DAYS} day`)
      .max(TRUST_LEVEL_LIMITS.MAX_PAYMENT_DEADLINE_DAYS, `Maximum deadline is ${TRUST_LEVEL_LIMITS.MAX_PAYMENT_DEADLINE_DAYS} days`),
  }).refine((data) => data.bufferAmount <= data.creditLimit, {
    message: 'Buffer amount cannot exceed credit limit',
    path: ['bufferAmount'],
  }),
});

export const updateTrustLevelSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').trim().optional(),
    description: z.string().trim().optional(),
    creditLimit: z.number().min(TRUST_LEVEL_LIMITS.MIN_CREDIT_LIMIT).optional(),
    bufferAmount: z.number().min(TRUST_LEVEL_LIMITS.MIN_BUFFER_AMOUNT).optional(),
    paymentDeadlineDays: z.number()
      .min(TRUST_LEVEL_LIMITS.MIN_PAYMENT_DEADLINE_DAYS)
      .max(TRUST_LEVEL_LIMITS.MAX_PAYMENT_DEADLINE_DAYS).optional(),
  }).refine((data) => {
    // If both are provided in the update, validate the constraint
    if (data.creditLimit !== undefined && data.bufferAmount !== undefined) {
      return data.bufferAmount <= data.creditLimit;
    }
    return true; // We'll validate DB state in the service if only one is updated
  }, {
    message: 'Buffer amount cannot exceed credit limit',
    path: ['bufferAmount'],
  }),
});
