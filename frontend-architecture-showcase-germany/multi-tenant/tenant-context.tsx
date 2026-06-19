import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getTenantContext, resolveTenantId } from './tenant-registry';
import type { TenantContext, TenantId } from './types';

interface TenantProviderState {
  tenantId: TenantId;
  context: TenantContext;
  setTenantId: (tenantId: TenantId) => void;
}

const TenantReactContext = createContext<TenantProviderState | null>(null);

interface TenantProviderProps {
  children: ReactNode;
  initialTenant?: TenantId;
}

export function TenantProvider({ children, initialTenant }: TenantProviderProps) {
  const urlTenant = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('tenant')
    : null;

  const [tenantId, setTenantIdState] = useState<TenantId>(
    initialTenant ?? resolveTenantId(urlTenant),
  );

  const setTenantId = useCallback((next: TenantId) => {
    setTenantIdState(next);
    const url = new URL(window.location.href);
    url.searchParams.set('tenant', next);
    window.history.replaceState({}, '', url.toString());
  }, []);

  const context = useMemo(() => getTenantContext(tenantId), [tenantId]);

  const value = useMemo(
    () => ({ tenantId, context, setTenantId }),
    [tenantId, context, setTenantId],
  );

  return (
    <TenantReactContext.Provider value={value}>
      {children}
    </TenantReactContext.Provider>
  );
}

export function useTenant(): TenantProviderState {
  const ctx = useContext(TenantReactContext);
  if (!ctx) {
    throw new Error('useTenant must be used within TenantProvider');
  }
  return ctx;
}
