import { useMemo } from 'react';
import { getConfig, buildResolvedConfig } from './get-config';
import { useTenant } from '../multi-tenant/tenant-context';
import type { TenantId } from '../multi-tenant/types';

export function useConfig<T = unknown>(key: string): T {
  const { tenantId } = useTenant();

  return useMemo(() => getConfig<T>(key, tenantId), [key, tenantId]);
}

export function useResolvedConfig(): Record<string, unknown> {
  const { tenantId } = useTenant();
  return useMemo(() => buildResolvedConfig(tenantId), [tenantId]);
}

export function createConfigAccessor(tenantId: TenantId) {
  return {
    get: <T = unknown>(key: string) => getConfig<T>(key, tenantId),
    getAll: () => buildResolvedConfig(tenantId),
  };
}
