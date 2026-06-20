import { computed, ref } from 'vue';
import type { UserRole } from '../feature-flags/feature-flag-registry';
import { MockKeycloakAdapter, hasAnyPermission, hasPermission, hasRole } from './keycloak-adapter';
import type { AuthUser, Permission } from './types';
import { tenantId } from '../multi-tenant/tenant-state';

export const authUser = ref<AuthUser | null>(null);
export const authLoading = ref(false);

export const isAuthenticated = computed(() => Boolean(authUser.value));

export async function login(role: UserRole): Promise<void> {
  authLoading.value = true;
  try {
    const user = await MockKeycloakAdapter.loginAs(role, tenantId.value);
    authUser.value = user;
    sessionStorage.setItem('stadtportal_session', JSON.stringify(user));
  } finally {
    authLoading.value = false;
  }
}

export function logout(): void {
  authUser.value = null;
  sessionStorage.removeItem('stadtportal_session');
}

export function can(permission: Permission): boolean {
  return hasPermission(authUser.value, permission);
}

export function canAny(permissions: Permission[]): boolean {
  return hasAnyPermission(authUser.value, permissions);
}

export function isRole(roles: UserRole | UserRole[]): boolean {
  return hasRole(authUser.value, roles);
}
