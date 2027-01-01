export const SUPPORTED_LOCALES = ['en', 'fr', 'ar'] as const;

// A fact about the languages, not a list of the shipped ones: adding Hebrew needs no change here.
export const RTL_LOCALES: readonly string[] = ['ar', 'fa', 'he', 'ur'];

export const DEFAULT_LOCALE = 'en' as const;

// Widened because TypeScript knows the length of today's list, and lint rejects a constant comparison.
export const HAS_LOCALE_CHOICE = (SUPPORTED_LOCALES as readonly string[]).length > 1;
