// Translated paths only, keyed by the page's route under src/pages. A page missing here is served
// under its own path in every locale (`missingRouteBehavior: 'use_default'` in astro.config.mjs).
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
