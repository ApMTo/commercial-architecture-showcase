import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { AppModule } from '../feature-flags/feature-flag-registry';
import type { UserRole } from '../feature-flags/feature-flag-registry';
import { isModuleAccessible } from '../feature-flags/feature-flag-registry';
import { useTenant } from '../multi-tenant/tenant-context';
import { useAuth } from './auth-context';
import type { Permission } from './types';

interface ProtectedRouteProps {
  children: ReactNode;
  module: AppModule;
  fallbackPath?: string;
}

export function ProtectedRoute({
  children,
  module,
  fallbackPath = '/unauthorized',
}: ProtectedRouteProps) {
  const { tenantId } = useTenant();
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  const role = user?.role ?? 'viewer';
  const accessible = isModuleAccessible(tenantId, module, role, isAuthenticated);

  if (!accessible) {
    const moduleDef = isModuleAccessible(tenantId, module, role, true);
    if (!moduleDef && !isAuthenticated) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
}

interface CanProps {
  permission?: Permission;
  permissions?: Permission[];
  role?: UserRole | UserRole[];
  fallback?: ReactNode;
  children: ReactNode;
}

export function Can({ permission, permissions, role, fallback = null, children }: CanProps) {
  const { can, canAny, isRole, isAuthenticated } = useAuth();

  if (role && !isRole(role)) {
    return <>{fallback}</>;
  }

  if (permission && !can(permission)) {
    return <>{fallback}</>;
  }

  if (permissions && !canAny(permissions)) {
    return <>{fallback}</>;
  }

  if ((permission || permissions || role) && !isAuthenticated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

interface RequireAuthProps {
  children: ReactNode;
  redirectTo?: string;
}

export function RequireAuth({ children, redirectTo = '/login' }: RequireAuthProps) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
