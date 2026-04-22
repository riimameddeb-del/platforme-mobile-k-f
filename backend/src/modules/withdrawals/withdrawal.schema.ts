import { z } from 'zod';

export const createWithdrawalSchema = z.object({
  body: z.object({
    amount: z.number().positive().min(20, 'Minimum withdrawal is 20'),
    iban: z.string().min(15).max(34).regex(/^[A-Z]{2}[0-9]{2}[A-Z0-9]{4,30}$/, 'Invalid IBAN format'),
  }),
});
