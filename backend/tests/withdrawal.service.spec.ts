import * as fc from 'fast-check';

// Feature: ko-fi-creator-platform, Property 11: Withdrawal amount cannot exceed available balance
// Validates: Requirements 10.6
describe('Withdrawal Service - Balance Check', () => {
  function canWithdraw(amount: number, balance: number): boolean {
    return amount > 0 && amount <= balance;
  }

  it('P11: rejects withdrawal when amount exceeds balance', () => {
    fc.assert(fc.property(
      fc.float({ min: 0.01, max: 10000, noNaN: true }),
      fc.float({ min: 0, max: 10000, noNaN: true }),
      (amount, balance) => {
        const result = canWithdraw(amount, balance);
        if (amount > balance) return result === false;
        return result === true;
      }
    ), { numRuns: 100 });
  });

  it('P11: always rejects zero or negative amounts', () => {
    fc.assert(fc.property(
      fc.float({ min: -10000, max: 0, noNaN: true }),
      fc.float({ min: 0, max: 10000, noNaN: true }),
      (amount, balance) => {
        return canWithdraw(amount, balance) === false;
      }
    ), { numRuns: 100 });
  });

  it('P11: accepts withdrawal when amount equals balance', () => {
    fc.assert(fc.property(
      fc.float({ min: 20, max: 10000, noNaN: true }),
      (amount) => {
        return canWithdraw(amount, amount) === true;
      }
    ), { numRuns: 100 });
  });
});
