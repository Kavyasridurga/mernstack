import { z } from 'zod';
import { TRANSACTION_CATEGORIES, TRANSACTION_TYPES } from '../models/Transaction.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP']).optional().default('INR'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP']).optional(),
});

export const transactionSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(100),
  amount: z.coerce
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be greater than 0')
    .max(100000000, 'Amount is too large'),
  type: z.enum(TRANSACTION_TYPES, {
    errorMap: () => ({ message: 'Type must be expense or income' }),
  }),
  category: z.enum(TRANSACTION_CATEGORIES, {
    errorMap: () => ({ message: 'Please select a valid category' }),
  }),
  date: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), 'Please provide a valid date')
    .optional(),
  notes: z.string().trim().max(300, 'Notes cannot exceed 300 characters').optional().default(''),
});

export const transactionUpdateSchema = transactionSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'At least one field must be provided for update'
);

export const budgetSchema = z.object({
  category: z.enum(TRANSACTION_CATEGORIES),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Month must be YYYY-MM'),
  limit: z.coerce.number().min(1, 'Budget limit must be at least 1').max(100000000),
});
