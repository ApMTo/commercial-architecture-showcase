import { SetMetadata } from '@nestjs/common';
import type { Permission } from '../rbac/permissions';
import { UserRole } from '../enums';

export const PERMISSIONS_KEY = 'permissions';
export const ROLES_KEY = 'roles';
export const IS_PUBLIC_KEY = 'isPublic';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
export const RequirePermissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
export const RequireRoles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
