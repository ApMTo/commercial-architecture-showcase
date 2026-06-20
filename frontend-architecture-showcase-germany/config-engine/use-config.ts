import { computed, type ComputedRef } from 'vue';
import { getConfig, buildResolvedConfig } from './get-config';
import { tenantId } from '../multi-tenant/tenant-state';
import type { TenantId } from '../multi-tenant/types';

export function useConfig<T = unknown>(key: string): ComputedRef<T> {
  return computed(() => getConfig<T>(key, tenantId.value));
}

export function useResolvedConfig(): ComputedRef<Record<string, unknown>> {
  return computed(() => buildResolvedConfig(tenantId.value));
}

export function createConfigAccessor(tenant: TenantId) {
  return {
    get: <T = unknown>(key: string) => getConfig<T>(key, tenant),
    getAll: () => buildResolvedConfig(tenant),
  };
}
