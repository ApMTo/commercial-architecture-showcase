import { useMemo } from 'react';
import {
  getAvailableModules,
  isModuleAccessible,
  resolveFeatureFlags,
  type AppModule,
  type ModuleDefinition,
} from './feature-flag-registry';
import { useTenant } from '../multi-tenant/tenant-context';
import { useAuth } from '../rbac-ui/auth-context';

export function useFeatureFlags() {
  const { tenantId } = useTenant();
  const { user, isAuthenticated } = useAuth();

  const state = useMemo(
    () => resolveFeatureFlags(tenantId),
    [tenantId],
  );

  const availableModules = useMemo(
    () => getAvailableModules(tenantId, user?.role),
    [tenantId, user?.role],
  );

  const canAccessModule = (moduleId: AppModule): boolean => {
    if (!user) {
      return isModuleAccessible(tenantId, moduleId, 'viewer', isAuthenticated);
    }
    return isModuleAccessible(tenantId, moduleId, user.role, isAuthenticated);
  };

  return {
    modules: state.modules,
    availableModules,
    canAccessModule,
  };
}

export function useModuleDefinition(moduleId: AppModule): ModuleDefinition | undefined {
  const { modules } = useFeatureFlags();
  return modules[moduleId];
}
