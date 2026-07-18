import { z } from 'zod';

export const createPaymentSchema = z.object({
  body: z.object({
    customerId: z.string().uuid({ message: 'Valid Customer ID is required' }),
    amount: z.number().positive({ message: 'Amount must be greater than zero' }),
    paymentMethod: z.enum(['CASH', 'UPI', 'PAYPAL'], { message: 'Invalid payment method' }),
    paymentReference: z.string().optional(),
    remarks: z.string().optional()
  })
});

export const refundPaymentSchema = z.object({
  params: z.object({
    id: z.string().uuid({ message: 'Valid Payment ID is required' })
  }),
  body: z.object({
    reason: z.string().min(5, { message: 'Refund reason is required (min 5 chars)' })
  })
});

export const generatePaypalLinkSchema = z.object({
  params: z.object({
    customerId: z.string().uuid({ message: 'Valid Customer ID is required' })
  }),
  body: z.object({
    amount: z.number().positive({ message: 'Amount must be greater than zero' })
  })
});
