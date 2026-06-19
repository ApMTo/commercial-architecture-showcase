import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { UserRole } from '../feature-flags/feature-flag-registry';
import { MockKeycloakAdapter, hasAnyPermission, hasPermission, hasRole } from './keycloak-adapter';
import type { AuthUser, Permission } from './types';

interface AuthProviderState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (role: UserRole) => Promise<void>;
  logout: () => void;
  can: (permission: Permission) => boolean;
  canAny: (permissions: Permission[]) => boolean;
  isRole: (roles: UserRole | UserRole[]) => boolean;
}

const AuthReactContext = createContext<AuthProviderState | null>(null);

interface AuthProviderProps {
  children: ReactNode;
  tenantId: string;
}

export function AuthProvider({ children, tenantId }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(async (role: UserRole) => {
    setIsLoading(true);
    try {
      const authenticatedUser = await MockKeycloakAdapter.loginAs(role, tenantId);
      setUser(authenticatedUser);
      sessionStorage.setItem('stadtportal_session', JSON.stringify(authenticatedUser));
    } finally {
      setIsLoading(false);
    }
  }, [tenantId]);

  const logout = useCallback(() => {
    setUser(null);
    sessionStorage.removeItem('stadtportal_session');
  }, []);

  const can = useCallback(
    (permission: Permission) => hasPermission(user, permission),
    [user],
  );

  const canAny = useCallback(
    (permissions: Permission[]) => hasAnyPermission(user, permissions),
    [user],
  );

  const isRole = useCallback(
    (roles: UserRole | UserRole[]) => hasRole(user, roles),
    [user],
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
      can,
      canAny,
      isRole,
    }),
    [user, isLoading, login, logout, can, canAny, isRole],
  );

  return (
    <AuthReactContext.Provider value={value}>
      {children}
    </AuthReactContext.Provider>
  );
}

export function useAuth(): AuthProviderState {
  const ctx = useContext(AuthReactContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
