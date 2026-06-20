import {
  authLoading,
  authUser,
  can,
  canAny,
  isAuthenticated,
  isRole,
  login,
  logout,
} from './auth-state';

export function useAuth() {
  return {
    user: authUser,
    isAuthenticated,
    isLoading: authLoading,
    login,
    logout,
    can,
    canAny,
    isRole,
  };
}
