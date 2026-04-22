import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z.object({
    displayName: z.string().min(1).max(100).optional(),
    bio: z.string().max(500, 'Bio must be 500 characters or less').optional(),
    socialLinks: z.record(z.string().url()).optional(),
    thankYouMessage: z.string().max(500).optional(),
    currency: z.enum(['EUR', 'USD', 'GBP']).optional(),
    commissionsEnabled: z.boolean().optional(),
    isPrivate: z.boolean().optional(),
  }),
});

export const createGoalSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200),
    description: z.string().max(500).optional(),
    targetAmount: z.number().positive(),
    currency: z.enum(['EUR', 'USD', 'GBP']).default('EUR'),
    deadline: z.string().datetime().optional(),
  }),
});

export const searchCreatorsSchema = z.object({
  query: z.object({
    q: z.string().optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
});
