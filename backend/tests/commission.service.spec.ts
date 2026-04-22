import * as fc from 'fast-check';
import { isValidTransition, VALID_TRANSITIONS, CommissionStatus } from '../src/modules/commissions/commission.types';

// Feature: ko-fi-creator-platform, Property 9: Commission status machine enforces valid transitions only
// Validates: Requirements 6.3
describe('Commission Service - State Machine', () => {
  const allStatuses: CommissionStatus[] = ['pending', 'accepted', 'in_progress', 'delivered', 'completed', 'rejected'];

  it('P9: all valid transitions are accepted', () => {
    for (const [from, tos] of Object.entries(VALID_TRANSITIONS)) {
      for (const to of tos) {
        expect(isValidTransition(from as CommissionStatus, to)).toBe(true);
      }
    }
  });

  it('P9: all invalid transitions are rejected', () => {
    fc.assert(fc.property(
      fc.constantFrom(...allStatuses),
      fc.constantFrom(...allStatuses),
      (from, to) => {
        const validTos = VALID_TRANSITIONS[from] ?? [];
        const shouldBeValid = validTos.includes(to);
        return isValidTransition(from, to) === shouldBeValid;
      }
    ), { numRuns: 100 });
  });

  it('P9: terminal states have no valid transitions', () => {
    expect(isValidTransition('completed', 'pending')).toBe(false);
    expect(isValidTransition('completed', 'accepted')).toBe(false);
    expect(isValidTransition('rejected', 'accepted')).toBe(false);
    expect(isValidTransition('rejected', 'pending')).toBe(false);
  });
});
