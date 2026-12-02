export const SUPPORTED_LOCALES = ['en', 'fr'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export type MessageArgs = Record<string, string | number>;

type Primitive = string | number | boolean | null | undefined;

export type TranslationKey<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends Primitive
    ? `${Prefix}${K}`
    : T[K] extends Record<string, unknown>
      ? TranslationKey<T[K], `${Prefix}${K}.`>
      : never;
}[keyof T & string];

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function matchLocale(tag: string | null | undefined): Locale | undefined {
  if (!tag) return undefined;
  const normalized = tag.trim().toLowerCase().replaceAll('_', '-');
  if (isLocale(normalized)) return normalized;

  const base = normalized.split('-')[0];
  return isLocale(base) ? base : undefined;
}

export function interpolate(template: string, args?: MessageArgs): string {
  if (!args) return template;

  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.hasOwn(args, key) ? String(args[key]) : match,
  );
}

export function lookupMessage(catalog: Record<string, unknown>, key: string): string | undefined {
  let current: unknown = catalog;

  for (const segment of key.split('.')) {
    if (typeof current !== 'object' || current === null || !Object.hasOwn(current, segment)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }

  return typeof current === 'string' ? current : undefined;
}

export function createTranslator<T extends Record<string, unknown>>(catalogs: Record<Locale, T>) {
  return function translate(locale: Locale, key: TranslationKey<T>, args?: MessageArgs): string {
    const message =
      lookupMessage(catalogs[locale], key) ?? lookupMessage(catalogs[DEFAULT_LOCALE], key) ?? key;

    return interpolate(message, args);
  };
}
