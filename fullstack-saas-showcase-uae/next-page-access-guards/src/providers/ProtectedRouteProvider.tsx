import React, {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { AccessGateResult, MemberRole, MemberSession } from '../domain/access.types';
import { needsSubscriptionRedirect } from '../utils/subscription.utils';

interface ProtectedRouteContextValue {
  isReady: boolean;
}

const ProtectedRouteContext = createContext<ProtectedRouteContextValue>({
  isReady: false,
});

export const useProtectedRoute = () => useContext(ProtectedRouteContext);

export interface ProtectedRouteProviderProps extends PropsWithChildren {
  session: MemberSession | null;
  isSessionLoading: boolean;
  allowedRoles: MemberRole[];
  redirectUrl?: string;
  requireSetupComplete?: boolean;
  additionalCheck?: () => boolean;
  onRedirect: (url: string) => void;
}

export function ProtectedRouteProvider({
  session,
  isSessionLoading,
  allowedRoles,
  redirectUrl = '/login',
  requireSetupComplete,
  additionalCheck,
  onRedirect,
  children,
}: ProtectedRouteProviderProps) {
  const [gateResult, setGateResult] = useState<AccessGateResult>({ allowed: false });

  useEffect(() => {
    if (isSessionLoading) return;

    const result = evaluateGates({
      session,
      allowedRoles,
      redirectUrl,
      requireSetupComplete,
      additionalCheck,
    });

    setGateResult(result);

    if (!result.allowed && result.redirectTo) {
      onRedirect(result.redirectTo);
    }
  }, [
    session,
    isSessionLoading,
    allowedRoles,
    redirectUrl,
    requireSetupComplete,
    additionalCheck,
    onRedirect,
  ]);

  const contextValue = useMemo(
    () => ({ isReady: gateResult.allowed }),
    [gateResult.allowed],
  );

  if (isSessionLoading) {
    return <div className="gate-loading">Authenticating…</div>;
  }

  if (!gateResult.allowed) {
    return (
      <div className="gate-denied">
        {gateResult.reason ?? 'Access denied'}
      </div>
    );
  }

  return (
    <ProtectedRouteContext.Provider value={contextValue}>
      {children}
    </ProtectedRouteContext.Provider>
  );
}

function evaluateGates(params: {
  session: MemberSession | null;
  allowedRoles: MemberRole[];
  redirectUrl: string;
  requireSetupComplete?: boolean;
  additionalCheck?: () => boolean;
}): AccessGateResult {
  const { session, allowedRoles, redirectUrl, requireSetupComplete, additionalCheck } =
    params;

  if (!session) {
    return { allowed: false, redirectTo: redirectUrl, reason: 'Not authenticated' };
  }

  if (!allowedRoles.includes(session.role)) {
    return { allowed: false, redirectTo: '/unauthorized', reason: 'Insufficient role' };
  }

  if (requireSetupComplete && !session.setupCompleted) {
    return { allowed: false, redirectTo: '/onboarding', reason: 'Setup incomplete' };
  }

  if (additionalCheck && !additionalCheck()) {
    return { allowed: false, redirectTo: '/unauthorized', reason: 'Additional check failed' };
  }

  if (
    needsSubscriptionRedirect(session.isPlatformStaff, session.organization)
  ) {
    return { allowed: false, redirectTo: '/billing', reason: 'Subscription required' };
  }

  return { allowed: true };
}
