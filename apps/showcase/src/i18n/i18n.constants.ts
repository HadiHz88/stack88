export const SHOWCASE_LOCALES = ['en', 'fr', 'ar'] as const;
export const DEFAULT_SHOWCASE_LOCALE = 'en' as const;
export const LOCAL_URL_BASE = 'https://local.invalid';

// Each language is named in itself, so a reader can find theirs whatever the page's language.
export const LOCALE_NAMES = {
  en: 'English',
  fr: 'Français',
  ar: 'العربية',
} as const satisfies Record<(typeof SHOWCASE_LOCALES)[number], string>;
