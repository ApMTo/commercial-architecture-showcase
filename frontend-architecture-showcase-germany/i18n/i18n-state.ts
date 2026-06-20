import { computed, ref } from 'vue';
import { translate, resolveTranslations } from './i18n-resolver';
import type { SupportedLocale } from './types';
import { tenantContext, tenantId } from '../multi-tenant/tenant-state';

const initialLocale = (tenantContext.value.locale.split('-')[0] as SupportedLocale) || 'de';

export const locale = ref<SupportedLocale>(initialLocale);

export const translations = computed(() => resolveTranslations(tenantId.value, locale.value));

export function t(key: string): string {
  return translate(key, tenantId.value, locale.value);
}

export function setLocale(next: SupportedLocale): void {
  locale.value = next;
}
