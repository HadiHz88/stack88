export const SITE_LOCALES = ['en', 'fr', 'ar'] as const;
export const DEFAULT_SITE_LOCALE = 'en' as const;

// Each language is named in itself, so a reader can find theirs whatever the page's language.
export const LOCALE_NAMES = {
  en: 'English',
  fr: 'Français',
  ar: 'العربية',
} as const satisfies Record<(typeof SITE_LOCALES)[number], string>;
