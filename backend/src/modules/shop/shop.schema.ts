import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200),
    description: z.string().max(2000).optional(),
    price: z.number().positive(),
    currency: z.enum(['EUR', 'USD', 'GBP']),
    type: z.enum(['digital', 'physical']),
    stock: z.number().int().nonnegative().optional(),
    discountCode: z.string().max(50).optional(),
    discountValue: z.number().positive().optional(),
    discountType: z.enum(['fixed', 'percentage']).optional(),
  }),
});

export const updateProductSchema = z.object({
  body: z.object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().max(2000).optional(),
    price: z.number().positive().optional(),
    currency: z.enum(['EUR', 'USD', 'GBP']).optional(),
    type: z.enum(['digital', 'physical']).optional(),
    stock: z.number().int().nonnegative().optional(),
    discountCode: z.string().max(50).optional(),
    discountValue: z.number().positive().optional(),
    discountType: z.enum(['fixed', 'percentage']).optional(),
  }),
});

export const createOrderSchema = z.object({
  body: z.object({
    productId: z.string().uuid(),
    discountCode: z.string().optional(),
    shippingAddress: z.record(z.unknown()).optional(),
  }),
});
