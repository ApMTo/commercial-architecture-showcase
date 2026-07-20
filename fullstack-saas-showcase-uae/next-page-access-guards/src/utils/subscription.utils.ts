import { SubscriptionStatus } from '../domain/access.types';

export function hasActiveSubscriptionOrTrial(org?: {
  subscriptionStatus: SubscriptionStatus;
  trialEndsAt?: string;
  nextBillingDate?: string;
}): boolean {
  if (!org) return false;

  if (
    org.subscriptionStatus === SubscriptionStatus.Active ||
    org.subscriptionStatus === SubscriptionStatus.Trialing
  ) {
    return true;
  }

  if (org.subscriptionStatus === SubscriptionStatus.Cancelled && org.nextBillingDate) {
    return new Date(org.nextBillingDate) > new Date();
  }

  if (org.trialEndsAt) {
    const trialEnd = new Date(org.trialEndsAt);
    trialEnd.setDate(trialEnd.getDate() + 1);
    return trialEnd > new Date();
  }

  return false;
}

export function needsSubscriptionRedirect(
  isPlatformStaff: boolean,
  org?: Parameters<typeof hasActiveSubscriptionOrTrial>[0],
): boolean {
  if (isPlatformStaff) return false;
  return !hasActiveSubscriptionOrTrial(org);
}
