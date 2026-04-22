export type CommissionStatus = 'pending' | 'accepted' | 'in_progress' | 'delivered' | 'completed' | 'rejected';

export const VALID_TRANSITIONS: Record<CommissionStatus, CommissionStatus[]> = {
  pending: ['accepted', 'rejected'],
  accepted: ['in_progress'],
  in_progress: ['delivered'],
  delivered: ['completed'],
  completed: [],
  rejected: [],
};

export function isValidTransition(from: CommissionStatus, to: CommissionStatus): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}
