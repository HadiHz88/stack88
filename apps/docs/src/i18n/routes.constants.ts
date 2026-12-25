// Translated paths only, keyed by the page's route under src/pages. A page missing here is served
// under its own path in every locale (`missingRouteBehavior` in astro.config.mjs), except the
// routes under ENGLISH_ONLY_ROUTE_PREFIXES, which exist in English alone.
export const LOCALIZED_ROUTES = {
  '/privacy': {
    fr: '/confidentialite',
    ar: '/الخصوصية',
  },
  '/changelog': {
    fr: '/notes-de-version',
    ar: '/سجل-التغييرات',
  },
} as const;

export const ENGLISH_ONLY_ROUTE_PREFIXES = ['/docs', '/ui'] as const;
