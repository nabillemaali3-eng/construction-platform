import { format, formatDistanceToNow } from 'date-fns';
import { enUS, fr, ar, type Locale } from 'date-fns/locale';

const locales: Record<string, Locale> = {
  en: enUS,
  fr,
  ar,
};

export function formatDate(date: Date | string, formatStr: string = 'PP', locale: string = 'en'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, formatStr, { locale: locales[locale] ?? enUS });
}

export function formatRelativeTime(date: Date | string, locale: string = 'en'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: locales[locale] ?? enUS });
}
