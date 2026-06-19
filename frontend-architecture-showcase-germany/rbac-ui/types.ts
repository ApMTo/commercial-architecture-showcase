import type { UserRole } from '../feature-flags/feature-flag-registry';

export type Permission =
  | 'dataset:read'
  | 'dataset:write'
  | 'dataset:delete'
  | 'dashboard:view'
  | 'dashboard:edit'
  | 'user:read'
  | 'user:manage'
  | 'twin:view'
  | 'twin:simulate'
  | 'org:settings';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  tenantId: string;
  permissions: Permission[];
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: AuthUser;
}

export interface KeycloakTokenClaims {
  sub: string;
  email: string;
  name: string;
  realm_access?: { roles: string[] };
  resource_access?: Record<string, { roles: string[] }>;
  tenant_id?: string;
}
