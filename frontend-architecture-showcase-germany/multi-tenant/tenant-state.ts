import { computed, ref } from 'vue';
import { getTenantContext, resolveTenantId } from './tenant-registry';
import type { TenantContext, TenantId } from './types';

const urlTenant = typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('tenant')
  : null;

export const tenantId = ref<TenantId>(resolveTenantId(urlTenant));

export const tenantContext = computed<TenantContext>(() => getTenantContext(tenantId.value));

export function setTenantId(next: TenantId): void {
  tenantId.value = next;
  const url = new URL(window.location.href);
  url.searchParams.set('tenant', next);
  window.history.replaceState({}, '', url.toString());
}
