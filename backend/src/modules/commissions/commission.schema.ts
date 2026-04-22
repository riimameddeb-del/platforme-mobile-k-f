import { z } from 'zod';

export const createCommissionSchema = z.object({
  body: z.object({
    creatorId: z.string().uuid(),
    description: z.string().min(10).max(2000),
    price: z.number().positive().optional(),
    currency: z.enum(['EUR', 'USD', 'GBP']).default('EUR'),
    deadline: z.string().datetime().optional(),
    paymentRequired: z.boolean().default(false),
  }),
});

export const transitionStatusSchema = z.object({
  body: z.object({
    status: z.enum(['accepted', 'in_progress', 'delivered', 'completed', 'rejected']),
  }),
  params: z.object({ id: z.string().uuid() }),
});

export const addMessageSchema = z.object({
  body: z.object({
    content: z.string().min(1).max(2000),
    fileS3Key: z.string().optional(),
  }),
  params: z.object({ id: z.string().uuid() }),
});
