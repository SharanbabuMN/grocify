import { z } from 'zod';

export const createPolicySchema = z.object({
  body: z.object({
    name: z.string().min(2, { message: 'Policy name is required' }),
    daysBeforeDue: z.number().int().min(0).optional().nullable(),
    daysAfterDue: z.number().int().min(0).optional().nullable(),
    maximumRetries: z.number().int().min(1).max(10).default(3),
    channel: z.enum(['SMS', 'EMAIL', 'WHATSAPP']),
    isActive: z.boolean().default(true)
  }).refine(data => data.daysBeforeDue != null || data.daysAfterDue != null, {
    message: "Must specify either daysBeforeDue or daysAfterDue",
    path: ["daysBeforeDue"]
  })
});

export const updatePolicySchema = z.object({
  params: z.object({
    id: z.string().uuid({ message: 'Valid Policy ID is required' })
  }),
  body: z.object({
    name: z.string().min(2).optional(),
    daysBeforeDue: z.number().int().min(0).optional().nullable(),
    daysAfterDue: z.number().int().min(0).optional().nullable(),
    maximumRetries: z.number().int().min(1).max(10).optional(),
    channel: z.enum(['SMS', 'EMAIL', 'WHATSAPP']).optional(),
    isActive: z.boolean().optional()
  }).refine(data => {
    if (Object.keys(data).length === 0) return true; // Only valid if not empty, handled upstream if needed
    return true;
  })
});

export const getCollectionsSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    status: z.enum(['ACTIVE', 'PAID', 'OVERDUE', 'CLOSED']).optional(),
    customerId: z.string().uuid().optional(),
    overdue: z.enum(['true', 'false']).optional()
  })
});
