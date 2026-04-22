import { z } from 'zod';

export const createPostSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(300),
    body: z.string().min(1),
    mediaS3Keys: z.array(z.string()).max(10).default([]),
    visibility: z.enum(['public', 'supporters_only', 'tier']).default('public'),
    requiredTierId: z.string().uuid().optional(),
    scheduledAt: z.string().datetime().optional(),
  }),
});

export const updatePostSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(300).optional(),
    body: z.string().min(1).optional(),
    mediaS3Keys: z.array(z.string()).optional(),
    visibility: z.enum(['public', 'supporters_only', 'tier']).optional(),
    requiredTierId: z.string().uuid().optional(),
    scheduledAt: z.string().datetime().optional(),
  }),
  params: z.object({ id: z.string().uuid() }),
});
