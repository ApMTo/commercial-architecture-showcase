import { tenantContext, tenantId, setTenantId } from './tenant-state';

export function useTenant() {
  return {
    tenantId,
    context: tenantContext,
    setTenantId,
  };
}
