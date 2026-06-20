import { computed, type ComputedRef } from 'vue';
import {
  getAvailableModules,
  isModuleAccessible,
  resolveFeatureFlags,
  type AppModule,
  type ModuleDefinition,
} from './feature-flag-registry';
import { tenantId } from '../multi-tenant/tenant-state';
import { authUser, isAuthenticated } from '../rbac-ui/auth-state';

export function useFeatureFlags() {
  const modules = computed(() => resolveFeatureFlags(tenantId.value).modules);

  const availableModules = computed(() =>
    getAvailableModules(tenantId.value, authUser.value?.role),
  );

  const canAccessModule = (moduleId: AppModule): boolean => {
    const role = authUser.value?.role ?? 'viewer';
    return isModuleAccessible(tenantId.value, moduleId, role, isAuthenticated.value);
  };

  return {
    modules,
    availableModules,
    canAccessModule,
  };
}

export function useModuleDefinition(moduleId: AppModule): ComputedRef<ModuleDefinition | undefined> {
  const { modules } = useFeatureFlags();
  return computed(() => modules.value[moduleId]);
}
