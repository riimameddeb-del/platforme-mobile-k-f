import { z } from 'zod';

export const createTierSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(100),
    description: z.string().max(500).optional(),
    monthlyPrice: z.number().positive(),
    currency: z.enum(['EUR', 'USD', 'GBP']),
    benefits: z.array(z.string()).min(1),
    sortOrder: z.number().int().nonnegative().optional(),
  }),
});

export const subscribeSchema = z.object({
  body: z.object({
    tierId: z.string().uuid(),
  }),
});
