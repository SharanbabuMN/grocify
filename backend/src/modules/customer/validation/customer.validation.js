import { z } from 'zod';

const addressSchema = z.object({
  addressLine1: z.string().optional().nullable(),
  addressLine2: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  postalCode: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
});

export const createCustomerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    phone: z.string().trim().min(5, 'Valid phone number is required'),
    alternatePhone: z.string().trim().optional().nullable(),
    email: z.string().email('Invalid email').optional().nullable().or(z.literal('')),
    trustLevelId: z.string().uuid('Invalid Trust Level ID'),
    notes: z.string().optional().nullable(),
    ...addressSchema.shape
  }).strict()
});

export const updateCustomerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).optional(),
    phone: z.string().trim().min(5).optional(),
    alternatePhone: z.string().trim().optional().nullable(),
    email: z.string().email().optional().nullable().or(z.literal('')),
    trustLevelId: z.string().uuid().optional(),
    notes: z.string().optional().nullable(),
    ...addressSchema.shape
  }).strict()
});

export const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(['ACTIVE', 'BLOCKED', 'INACTIVE'])
  }).strict()
});
