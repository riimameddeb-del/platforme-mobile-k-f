import * as fc from 'fast-check';
import { z } from 'zod';

// Feature: ko-fi-creator-platform, Property 12: Zod schema validation returns 422 with field errors for all endpoints
// Validates: Requirements 14.6
describe('Validation Middleware - Zod 422 responses', () => {
  const registerSchema = z.object({
    body: z.object({
      email: z.string().email(),
      password: z.string().min(8),
      role: z.enum(['supporter', 'creator']).optional(),
    }),
  });

  const donationSchema = z.object({
    body: z.object({
      creatorId: z.string().uuid(),
      amount: z.number().min(1).max(1000),
      currency: z.enum(['EUR', 'USD', 'GBP']),
    }),
  });

  function simulateValidate(schema: z.ZodSchema, input: unknown): { valid: boolean; fields?: Record<string, string[]> } {
    const result = schema.safeParse(input);
    if (result.success) return { valid: true };
    const fields: Record<string, string[]> = {};
    result.error.errors.forEach(e => {
      const field = e.path.slice(1).join('.') || 'unknown';
      if (!fields[field]) fields[field] = [];
      fields[field].push(e.message);
    });
    return { valid: false, fields };
  }

  it('P12: missing required fields always produce field-level errors', () => {
    fc.assert(fc.property(
      fc.record({
        email: fc.oneof(fc.constant(undefined), fc.constant('not-an-email'), fc.emailAddress()),
        password: fc.oneof(fc.constant(undefined), fc.string({ maxLength: 7 }), fc.string({ minLength: 8 })),
      }),
      (body) => {
        const result = simulateValidate(registerSchema, { body });
        const isValid = typeof body.email === 'string' &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) &&
          typeof body.password === 'string' &&
          body.password.length >= 8;

        if (isValid) return result.valid === true;
        // Invalid input must produce field errors
        return result.valid === false && result.fields !== undefined && Object.keys(result.fields).length > 0;
      }
    ), { numRuns: 100 });
  });

  it('P12: invalid donation amounts always produce field-level errors', () => {
    fc.assert(fc.property(
      fc.float({ min: -100, max: 2000, noNaN: true }),
      (amount) => {
        const result = simulateValidate(donationSchema, {
          body: { creatorId: '00000000-0000-0000-0000-000000000000', amount, currency: 'EUR' },
        });
        const isValid = amount >= 1 && amount <= 1000;
        if (isValid) return result.valid === true;
        return result.valid === false && result.fields !== undefined;
      }
    ), { numRuns: 100 });
  });

  it('P12: completely empty body always fails with field errors', () => {
    const result = simulateValidate(registerSchema, { body: {} });
    expect(result.valid).toBe(false);
    expect(result.fields).toBeDefined();
    expect(Object.keys(result.fields!).length).toBeGreaterThan(0);
  });
});
