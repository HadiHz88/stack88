import { ISO_DATE_PREFIX_LENGTH } from './date.constants';

export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, ISO_DATE_PREFIX_LENGTH);
}

export function formatLongDate(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(date);
}
