import { z } from 'zod';

export const donationIntentSchema = z.object({
  body: z.object({
    // Accept either creatorSlug (new) or creatorId (legacy)
    creatorSlug: z.string().min(1).optional(),
    creatorId: z.string().optional(),
    amount: z.number().min(1).max(1000),
    currency: z.enum(['EUR', 'USD', 'GBP']).default('EUR'),
    message: z.string().max(500).optional(),
  }).refine(
    (data) => data.creatorSlug || data.creatorId,
    { message: 'creatorSlug or creatorId is required', path: ['creatorSlug'] }
  ),
});
