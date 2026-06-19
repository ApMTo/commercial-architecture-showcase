import type { UserRole } from '../feature-flags/feature-flag-registry';
import type { AuthUser, KeycloakTokenClaims, Permission } from './types';

const ROLE_PERMISSION_MAP: Record<UserRole, Permission[]> = {
  admin: [
    'dataset:read',
    'dataset:write',
    'dataset:delete',
    'dashboard:view',
    'dashboard:edit',
    'user:read',
    'user:manage',
    'twin:view',
    'twin:simulate',
    'org:settings',
  ],
  editor: [
    'dataset:read',
    'dataset:write',
    'dashboard:view',
    'dashboard:edit',
    'twin:view',
    'twin:simulate',
  ],
  viewer: [
    'dataset:read',
    'dashboard:view',
    'twin:view',
  ],
};

export class MockKeycloakAdapter {
  private static readonly DEMO_USERS: Record<UserRole, Omit<AuthUser, 'permissions'>> = {
    admin: {
      id: 'usr-admin-001',
      email: 'admin@stadtportal.de',
      displayName: 'Anna Administrator',
      role: 'admin',
      tenantId: 'berlin',
    },
    editor: {
      id: 'usr-editor-001',
      email: 'editor@stadtportal.de',
      displayName: 'Erik Editor',
      role: 'editor',
      tenantId: 'berlin',
    },
    viewer: {
      id: 'usr-viewer-001',
      email: 'viewer@stadtportal.de',
      displayName: 'Vera Viewer',
      role: 'viewer',
      tenantId: 'berlin',
    },
  };

  static async loginAs(role: UserRole, tenantId: string): Promise<AuthUser> {
    await this.simulateNetworkLatency();

    const base = this.DEMO_USERS[role];
    return {
      ...base,
      tenantId,
      permissions: [...ROLE_PERMISSION_MAP[role]],
    };
  }

  static parseTokenClaims(claims: KeycloakTokenClaims): AuthUser {
    const roles = claims.realm_access?.roles ?? [];
    const role = this.mapExternalRole(roles);
    const tenantId = claims.tenant_id ?? 'default';

    return {
      id: claims.sub,
      email: claims.email,
      displayName: claims.name,
      role,
      tenantId,
      permissions: [...ROLE_PERMISSION_MAP[role]],
    };
  }

  static mapExternalRole(externalRoles: string[]): UserRole {
    if (externalRoles.includes('stadtportal-admin')) return 'admin';
    if (externalRoles.includes('stadtportal-editor')) return 'editor';
    return 'viewer';
  }

  private static simulateNetworkLatency(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 180));
  }
}

export function hasPermission(user: AuthUser | null, permission: Permission): boolean {
  if (!user) return false;
  return user.permissions.includes(permission);
}

export function hasAnyPermission(
  user: AuthUser | null,
  permissions: Permission[],
): boolean {
  return permissions.some((p) => hasPermission(user, p));
}

export function hasRole(user: AuthUser | null, roles: UserRole | UserRole[]): boolean {
  if (!user) return false;
  const allowed = Array.isArray(roles) ? roles : [roles];
  return allowed.includes(user.role);
}
