import { z } from 'zod';

export const createCreditSaleSchema = z.object({
  body: z.object({
    customerId: z.string().uuid({ message: 'Valid Customer ID is required' }),
    saleDate: z.string().datetime({ offset: true }).optional(),
    remarks: z.string().max(500).optional(),
    items: z
      .array(
        z.object({
          productName: z.string().min(1, { message: 'Product name is required' }),
          quantity: z
            .number()
            .int()
            .positive({ message: 'Quantity must be a positive integer' }),
          unitPrice: z
            .number()
            .nonnegative({ message: 'Unit price cannot be negative' }),
          discount: z
            .number()
            .nonnegative({ message: 'Item discount cannot be negative' })
            .optional()
            .default(0),
        })
      )
      .min(1, { message: 'At least one item is required' }),
    discount: z
      .number()
      .nonnegative({ message: 'Invoice discount cannot be negative' })
      .optional()
      .default(0),
    tax: z
      .number()
      .nonnegative({ message: 'Tax cannot be negative' })
      .optional()
      .default(0),
    overrideReason: z.string().min(5).optional(), // Provided on retry when override is needed
  }),
});

export const reverseCreditSaleSchema = z.object({
  params: z.object({
    id: z.string().uuid({ message: 'Valid Sale ID is required' }),
  }),
  body: z.object({
    reason: z.string().min(5, { message: 'Reversal reason is required (min 5 chars)' }),
  }),
});

export const listCreditSalesQuerySchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    customerId: z.string().uuid().optional(),
    status: z.enum(['PENDING', 'APPROVED', 'CANCELLED', 'REVERSED']).optional(),
    invoiceNumber: z.string().optional(),
    search: z.string().optional(),
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
  }),
});
