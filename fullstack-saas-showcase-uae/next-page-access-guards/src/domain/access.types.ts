export enum MemberRole {
  Admin = 'admin',
  Manager = 'manager',
  Member = 'member',
}

export enum SubscriptionStatus {
  Active = 'active',
  Trialing = 'trialing',
  Cancelled = 'cancelled',
  Expired = 'expired',
}

export interface MemberSession {
  id: string;
  role: MemberRole;
  isPlatformStaff: boolean;
  setupCompleted: boolean;
  organization?: {
    subscriptionStatus: SubscriptionStatus;
    trialEndsAt?: string;
    nextBillingDate?: string;
  };
}

export interface AccessGateResult {
  allowed: boolean;
  redirectTo?: string;
  reason?: string;
}
