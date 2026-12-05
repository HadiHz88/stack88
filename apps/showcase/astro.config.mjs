import sitemap from '@astrojs/sitemap';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import localizedRoutes from 'astro-localized-routes';
import { defineConfig } from 'astro/config';

import { DEFAULT_SHOWCASE_LOCALE, SHOWCASE_LOCALES } from './src/i18n/i18n.constants';
import { LOCALIZED_ROUTES } from './src/i18n/routes.constants';
import { SITE_URL } from './src/lib/site.constants';

export default defineConfig({
  site: SITE_URL,
  integrations: [
    localizedRoutes({
      locales: SHOWCASE_LOCALES,
      defaultLocale: DEFAULT_SHOWCASE_LOCALE,
      routes: LOCALIZED_ROUTES,
      missingRouteBehavior: 'use_default',
    }),
    sitemap(),
  ],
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
