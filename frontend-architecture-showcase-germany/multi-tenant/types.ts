export type TenantId = 'berlin' | 'munich' | 'hamburg' | 'default';

export interface TenantContext {
  tenantId: TenantId;
  displayName: string;
  locale: string;
  timezone: string;
  branding: TenantBranding;
}

export interface TenantBranding {
  primaryColor: string;
  secondaryColor: string;
  logoAssetKey: string;
  faviconAssetKey: string;
}

export interface ConfigLayer {
  global: Record<string, unknown>;
  tenant: Record<string, unknown>;
  assets: Record<string, unknown>;
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};
