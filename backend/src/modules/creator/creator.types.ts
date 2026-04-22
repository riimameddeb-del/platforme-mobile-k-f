export interface UpdateProfileDto {
  displayName?: string;
  bio?: string;
  socialLinks?: Record<string, string>;
  thankYouMessage?: string;
  currency?: 'EUR' | 'USD' | 'GBP';
  commissionsEnabled?: boolean;
  isPrivate?: boolean;
}
