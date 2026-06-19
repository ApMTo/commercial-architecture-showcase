import {
  ASSET_CONFIG_OVERRIDES,
  GLOBAL_CONFIG,
  TENANT_CONFIG_OVERRIDES,
} from './config-layers';
import { deepMerge, getNestedValue } from './merge-utils';
import type { TenantId } from '../multi-tenant/types';

const DEFAULT_FALLBACKS: Record<string, unknown> = {
  'platform.name': 'Stadtportal',
  'platform.maxUploadMb': 25,
  'ui.density': 'comfortable',
  'ui.dateFormat': 'DD.MM.YYYY',
};

const resolvedCache = new Map<string, Record<string, unknown>>();

export function buildResolvedConfig(tenant: TenantId): Record<string, unknown> {
  const cacheKey = tenant;
  const cached = resolvedCache.get(cacheKey);
  if (cached) return cached;

  const merged = deepMerge<Record<string, unknown>>(
    GLOBAL_CONFIG,
    TENANT_CONFIG_OVERRIDES[tenant] ?? {},
    ASSET_CONFIG_OVERRIDES[tenant] ?? {},
  );

  resolvedCache.set(cacheKey, merged);
  return merged;
}

export function getConfig<T = unknown>(key: string, tenant: TenantId): T {
  const resolved = buildResolvedConfig(tenant);
  const value = getNestedValue(resolved, key);

  if (value !== undefined) {
    return value as T;
  }

  const fallback = DEFAULT_FALLBACKS[key];
  if (fallback !== undefined) {
    return fallback as T;
  }

  throw new ConfigResolutionError(key, tenant);
}

export class ConfigResolutionError extends Error {
  constructor(key: string, tenant: TenantId) {
    super(`Configuration key "${key}" could not be resolved for tenant "${tenant}"`);
    this.name = 'ConfigResolutionError';
  }
}

export function invalidateConfigCache(tenant?: TenantId): void {
  if (tenant) {
    resolvedCache.delete(tenant);
    return;
  }
  resolvedCache.clear();
}
