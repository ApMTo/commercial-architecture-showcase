import { deepMerge } from '../config-engine/merge-utils';
import {
  GLOBAL_TRANSLATIONS,
  TENANT_TRANSLATION_OVERRIDES,
} from './translation-catalog';
import type { SupportedLocale, TranslationDictionary } from './types';

const DEFAULT_LOCALE: SupportedLocale = 'de';

export function resolveTranslations(
  tenant: string,
  locale: SupportedLocale = DEFAULT_LOCALE,
): TranslationDictionary {
  const global = GLOBAL_TRANSLATIONS[locale] ?? GLOBAL_TRANSLATIONS[DEFAULT_LOCALE];
  const tenantOverrides =
    TENANT_TRANSLATION_OVERRIDES[tenant]?.[locale] ??
    TENANT_TRANSLATION_OVERRIDES[tenant]?.[DEFAULT_LOCALE] ??
    {};

  return deepMerge<TranslationDictionary>(
    global as TranslationDictionary,
    tenantOverrides as TranslationDictionary,
  );
}

export function translate(
  key: string,
  tenant: string,
  locale: SupportedLocale = DEFAULT_LOCALE,
): string {
  const primary = resolveTranslations(tenant, locale);
  const value = lookupKey(primary, key);

  if (typeof value === 'string') return value;

  if (locale !== DEFAULT_LOCALE) {
    const fallback = resolveTranslations(tenant, DEFAULT_LOCALE);
    const fallbackValue = lookupKey(fallback, key);
    if (typeof fallbackValue === 'string') return fallbackValue;
  }

  return key;
}

function lookupKey(
  dict: TranslationDictionary,
  key: string,
): string | TranslationDictionary | undefined {
  return key.split('.').reduce<string | TranslationDictionary | undefined>((acc, segment) => {
    if (typeof acc === 'string' || acc === undefined) return undefined;
    return acc[segment];
  }, dict);
}
