import type { Locale } from '$/i18n/i18n.types';

export const byLocale =
  (locale: Locale) =>
  ({ id }: { id: string }) =>
    id.startsWith(`${locale}/`);

export const toSlug = (id: string) => id.slice(id.indexOf('/') + 1);
