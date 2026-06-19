export type SupportedLocale = 'de' | 'en';

export interface TranslationDictionary {
  [key: string]: string | TranslationDictionary;
}

export interface I18nContext {
  locale: SupportedLocale;
  fallbackLocale: SupportedLocale;
  translations: TranslationDictionary;
}
