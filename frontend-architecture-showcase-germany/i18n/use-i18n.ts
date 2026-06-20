import { locale, setLocale, t, translations } from './i18n-state';

export function useI18n() {
  return {
    locale,
    setLocale,
    t,
    translations,
  };
}
