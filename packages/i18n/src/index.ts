import enCommon from './en/common.json';
import frCommon from './fr/common.json';
import arCommon from './ar/common.json';

export type Language = 'en' | 'fr' | 'ar';
export type Namespace = 'common';

type NestedTranslation = { [key: string]: string | NestedTranslation };

const resources: Record<Language, Record<Namespace, NestedTranslation>> = {
  en: { common: enCommon as NestedTranslation },
  fr: { common: frCommon as NestedTranslation },
  ar: { common: arCommon as NestedTranslation },
};

export function t(key: string, locale: Language = 'en', ns: Namespace = 'common'): string {
  const keys = key.split('.');
  let value: string | NestedTranslation | undefined = resources[locale]?.[ns] ?? resources.en.common;

  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k] as string | NestedTranslation;
    } else {
      return key;
    }
  }

  return typeof value === 'string' ? value : key;
}

export function getLocaleDir(locale: Language): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

export { resources };
