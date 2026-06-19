import type { TenantContext, TenantId } from './types';

export const TENANT_REGISTRY: Record<TenantId, TenantContext> = {
  default: {
    tenantId: 'default',
    displayName: 'Stadtportal Demo',
    locale: 'de-DE',
    timezone: 'Europe/Berlin',
    branding: {
      primaryColor: '#1a365d',
      secondaryColor: '#2b6cb0',
      logoAssetKey: 'global/logo.svg',
      faviconAssetKey: 'global/favicon.ico',
    },
  },
  berlin: {
    tenantId: 'berlin',
    displayName: 'Berlin Smart City',
    locale: 'de-DE',
    timezone: 'Europe/Berlin',
    branding: {
      primaryColor: '#b91c1c',
      secondaryColor: '#dc2626',
      logoAssetKey: 'berlin/logo.svg',
      faviconAssetKey: 'berlin/favicon.ico',
    },
  },
  munich: {
    tenantId: 'munich',
    displayName: 'München Digital',
    locale: 'de-DE',
    timezone: 'Europe/Berlin',
    branding: {
      primaryColor: '#1e40af',
      secondaryColor: '#3b82f6',
      logoAssetKey: 'munich/logo.svg',
      faviconAssetKey: 'munich/favicon.ico',
    },
  },
  hamburg: {
    tenantId: 'hamburg',
    displayName: 'Hamburg Connect',
    locale: 'de-DE',
    timezone: 'Europe/Berlin',
    branding: {
      primaryColor: '#065f46',
      secondaryColor: '#059669',
      logoAssetKey: 'hamburg/logo.svg',
      faviconAssetKey: 'hamburg/favicon.ico',
    },
  },
};

export function resolveTenantId(raw: string | null | undefined): TenantId {
  if (raw && raw in TENANT_REGISTRY) {
    return raw as TenantId;
  }
  return 'default';
}

export function getTenantContext(tenantId: TenantId): TenantContext {
  return TENANT_REGISTRY[tenantId];
}
