// Translated paths only, keyed by the page's route under src/pages. A page missing here is served
// under its own path in every locale (`missingRouteBehavior: 'use_default'` in astro.config.mjs).
export const LOCALIZED_ROUTES = {
  '/posts/[slug]': {
    fr: '/articles/[slug]',
    ar: '/مقالات/[slug]',
  },
} as const;
