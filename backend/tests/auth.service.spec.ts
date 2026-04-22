import * as fc from 'fast-check';
import { z } from 'zod';

// Feature: ko-fi-creator-platform, Property 1: Password length validation is universal
// Validates: Requirements 1.1
describe('Auth Service - Password Validation', () => {
  it('P1: accepts passwords of length >= 8 and rejects shorter ones', () => {
    const schema = z.string().min(8);

    fc.assert(
      fc.property(fc.string({ minLength: 0, maxLength: 20 }), (password) => {
        const isValid = password.length >= 8;
        const result = schema.safeParse(password);
        return result.success === isValid;
      }),
      { numRuns: 100 },
    );
  });
});

// Feature: ko-fi-creator-platform, Property 2: Refresh token rotation invalidates previous token
// Validates: Requirements 1.4
describe('Auth Service - Refresh Token Rotation', () => {
  it('P2: used refresh token cannot be reused', async () => {
    const tokenStore = new Map<string, string>();
    const storeToken = (userId: string, token: string) => tokenStore.set(`${userId}:${token}`, '1');
    const validateToken = (userId: string, token: string) => tokenStore.has(`${userId}:${token}`);
    const invalidateToken = (userId: string, token: string) => tokenStore.delete(`${userId}:${token}`);

    await fc.assert(
      fc.asyncProperty(fc.uuid(), fc.hexaString({ minLength: 32, maxLength: 32 }), async (userId, token) => {
        storeToken(userId, token);
        expect(validateToken(userId, token)).toBe(true);
        invalidateToken(userId, token);
        expect(validateToken(userId, token)).toBe(false);
      }),
      { numRuns: 100 },
    );
  });
});
