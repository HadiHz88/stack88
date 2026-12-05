import { rename, rm } from 'node:fs/promises';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import localizedRoutes from 'astro-localized-routes';
import { defineConfig } from 'astro/config';

import { DEFAULT_WEBSITE_LOCALE, WEBSITE_LOCALES } from './src/i18n/i18n.constants';
import { ENGLISH_ONLY_ROUTE_PREFIX, LOCALIZED_ROUTES } from './src/i18n/routes.constants';
import { SHIKI_OPTIONS } from './src/lib/shiki.options';
import { SITE_URL } from './src/lib/site.constants';

// Static hosts serve the `404.html` nearest the missing path (Cloudflare Pages walks up to it), but
// Astro names only the root copy that way: the localized ones build to `<locale>/404/index.html`.
const localizedNotFoundFiles = {
  name: 'localized-404-files',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const localized = WEBSITE_LOCALES.filter((locale) => locale !== DEFAULT_WEBSITE_LOCALE);
      for (const locale of localized) {
        await rename(new URL(`${locale}/404/index.html`, dir), new URL(`${locale}/404.html`, dir));
        await rm(new URL(`${locale}/404/`, dir), { recursive: true });
      }
    },
  },
};

export default defineConfig({
  site: SITE_URL,
  integrations: [
    localizedRoutes({
      locales: WEBSITE_LOCALES,
      defaultLocale: DEFAULT_WEBSITE_LOCALE,
      routes: LOCALIZED_ROUTES,
      missingRouteBehavior: (route, locale) =>
        route.startsWith(ENGLISH_ONLY_ROUTE_PREFIX) && locale !== DEFAULT_WEBSITE_LOCALE
          ? 'ignore'
          : 'use_default',
    }),
    react(),
    sitemap(),
    localizedNotFoundFiles,
  ],
  markdown: {
    shikiConfig: SHIKI_OPTIONS,
  },
  vite: {
    plugins: [
      tailwindcss(),
      paraglideVitePlugin({
        project: './project.inlang',
        outdir: './src/.generated/paraglide',
        emitTsDeclarations: true,
        outputStructure: 'message-modules',
        strategy: ['baseLocale'],
      }),
    ],
  },
});
