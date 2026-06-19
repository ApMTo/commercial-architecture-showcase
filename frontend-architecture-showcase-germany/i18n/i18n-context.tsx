import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { translate, resolveTranslations } from './i18n-resolver';
import type { SupportedLocale, TranslationDictionary } from './types';
import { useTenant } from '../multi-tenant/tenant-context';

interface I18nProviderState {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  t: (key: string) => string;
  translations: TranslationDictionary;
}

const I18nReactContext = createContext<I18nProviderState | null>(null);

interface I18nProviderProps {
  children: ReactNode;
  initialLocale?: SupportedLocale;
}

export function I18nProvider({ children, initialLocale = 'de' }: I18nProviderProps) {
  const { tenantId, context } = useTenant();
  const [locale, setLocale] = useState<SupportedLocale>(
    (context.locale.split('-')[0] as SupportedLocale) ?? initialLocale,
  );

  const translations = useMemo(
    () => resolveTranslations(tenantId, locale),
    [tenantId, locale],
  );

  const t = useCallback(
    (key: string) => translate(key, tenantId, locale),
    [tenantId, locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, translations }),
    [locale, setLocale, t, translations],
  );

  return (
    <I18nReactContext.Provider value={value}>
      {children}
    </I18nReactContext.Provider>
  );
}

export function useI18n(): I18nProviderState {
  const ctx = useContext(I18nReactContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
