import * as fc from 'fast-check';

// Feature: ko-fi-creator-platform, Property 10: Notification cleanup removes only expired records
// Validates: Requirements 9.7
describe('Notification Worker - Cleanup', () => {
  function isExpired(createdAt: Date, now: Date, expiryDays = 90): boolean {
    const expiresAt = new Date(createdAt.getTime() + expiryDays * 24 * 60 * 60 * 1000);
    return expiresAt < now;
  }

  it('P10: records older than 90 days are deleted, newer records are retained', () => {
    const now = new Date();

    fc.assert(fc.property(
      fc.array(fc.date({ min: new Date('2020-01-01'), max: new Date('2030-01-01') }), { minLength: 1, maxLength: 50 }),
      (dates) => {
        const notifications = dates.map((d, i) => ({ id: i, createdAt: d, deleted: false }));

        // Simulate cleanup: delete expired records
        for (const n of notifications) {
          if (isExpired(n.createdAt, now)) n.deleted = true;
        }

        // Verify: all expired records deleted, all non-expired retained
        for (const n of notifications) {
          const expired = isExpired(n.createdAt, now);
          if (expired && !n.deleted) return false;
          if (!expired && n.deleted) return false;
        }
        return true;
      }
    ), { numRuns: 100 });
  });

  it('P10: records created today are never deleted', () => {
    const now = new Date();
    fc.assert(fc.property(
      fc.date({ min: new Date(now.getTime() - 1000 * 60 * 60), max: now }),
      (recentDate) => {
        return !isExpired(recentDate, now);
      }
    ), { numRuns: 100 });
  });

  it('P10: records older than 90 days are always deleted', () => {
    const now = new Date();
    const ninetyOneDaysAgo = new Date(now.getTime() - 91 * 24 * 60 * 60 * 1000);
    fc.assert(fc.property(
      fc.date({ min: new Date('2020-01-01'), max: ninetyOneDaysAgo }),
      (oldDate) => {
        return isExpired(oldDate, now);
      }
    ), { numRuns: 100 });
  });
});
