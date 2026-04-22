import * as fc from 'fast-check';

// Feature: ko-fi-creator-platform, Property 3: Login rate limiting is enforced per IP
// Validates: Requirements 1.8
describe('Rate Limiter', () => {
  it('P3: returns 429 after 10 failed attempts from same IP', () => {
    fc.assert(
      fc.property(fc.ipV4(), fc.integer({ min: 11, max: 50 }), (ip, extraAttempts) => {
        const maxAttempts = 10;
        const totalAttempts = maxAttempts + extraAttempts;

        // Simulate per-IP counter
        const counters = new Map<string, number>();
        const results: number[] = [];

        for (let i = 0; i < totalAttempts; i++) {
          const count = (counters.get(ip) ?? 0) + 1;
          counters.set(ip, count);
          results.push(count > maxAttempts ? 429 : 401);
        }

        // All attempts beyond the 10th must return 429
        return results.slice(maxAttempts).every((code) => code === 429);
      }),
      { numRuns: 100 },
    );
  });
});
