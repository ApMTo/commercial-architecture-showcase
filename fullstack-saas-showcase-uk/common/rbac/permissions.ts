import { UserRole } from '../enums';

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  [UserRole.SUPER_ADMIN]: 100,
  [UserRole.ORG_ADMIN]: 80,
  [UserRole.DATA_MANAGER]: 60,
  [UserRole.VIEWER]: 20,
};

export type Permission =
  | 'organization:read'
  | 'organization:write'
  | 'organization:delete'
  | 'user:read'
  | 'user:write'
  | 'dataset:read'
  | 'dataset:write'
  | 'dataset:delete'
  | 'dataset:import'
  | 'job:read'
  | 'job:trigger';

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.SUPER_ADMIN]: [
    'organization:read',
    'organization:write',
    'organization:delete',
    'user:read',
    'user:write',
    'dataset:read',
    'dataset:write',
    'dataset:delete',
    'dataset:import',
    'job:read',
    'job:trigger',
  ],
  [UserRole.ORG_ADMIN]: [
    'organization:read',
    'organization:write',
    'user:read',
    'user:write',
    'dataset:read',
    'dataset:write',
    'dataset:delete',
    'dataset:import',
    'job:read',
    'job:trigger',
  ],
  [UserRole.DATA_MANAGER]: [
    'organization:read',
    'dataset:read',
    'dataset:write',
    'dataset:import',
    'job:read',
    'job:trigger',
  ],
  [UserRole.VIEWER]: [
    'organization:read',
    'dataset:read',
    'job:read',
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function hasMinimumRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}
