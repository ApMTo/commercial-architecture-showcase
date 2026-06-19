import { hasPermission, ROLE_PERMISSIONS } from '../common/rbac/permissions';
import { UserRole } from '../common/enums';

describe('RBAC Permissions', () => {
  it('grants super admin all permissions', () => {
    expect(hasPermission(UserRole.SUPER_ADMIN, 'organization:delete')).toBe(true);
    expect(hasPermission(UserRole.SUPER_ADMIN, 'dataset:import')).toBe(true);
  });

  it('restricts viewer to read-only operations', () => {
    expect(hasPermission(UserRole.VIEWER, 'dataset:read')).toBe(true);
    expect(hasPermission(UserRole.VIEWER, 'dataset:write')).toBe(false);
    expect(hasPermission(UserRole.VIEWER, 'organization:write')).toBe(false);
  });

  it('allows data manager to import but not delete orgs', () => {
    expect(hasPermission(UserRole.DATA_MANAGER, 'dataset:import')).toBe(true);
    expect(hasPermission(UserRole.DATA_MANAGER, 'organization:delete')).toBe(false);
  });

  it('defines permissions for every role', () => {
    const roles = Object.values(UserRole);
    roles.forEach((role) => {
      expect(ROLE_PERMISSIONS[role].length).toBeGreaterThan(0);
    });
  });
});
