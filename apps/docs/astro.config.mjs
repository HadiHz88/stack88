import { rename, rm } from 'node:fs/promises';
import { satteri } from '@astrojs/markdown-satteri';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import localizedRoutes from 'astro-localized-routes';
import { defineConfig } from 'astro/config';

import { DEFAULT_SITE_LOCALE, SITE_LOCALES } from './src/i18n/i18n.constants';
import { ENGLISH_ONLY_ROUTE_PREFIXES, LOCALIZED_ROUTES } from './src/i18n/routes.constants';
import { env } from './src/lib/env';
import { FILE_TREE_PLUGIN } from './src/lib/file-tree/file-tree.plugin';
import { FONT_FAMILIES } from './src/lib/fonts/fonts.options';
import { SHIKI_OPTIONS } from './src/lib/shiki.options';
import { SITE_URL } from './src/lib/site.constants';
import { createStartRoutesPlugin } from './src/lib/start-routes/start-routes.plugin';

// Static hosts serve the `404.html` nearest the missing path (Cloudflare Pages walks up to it), but
// Astro names only the root copy that way: the localized ones build to `<locale>/404/index.html`.
const localizedNotFoundFiles = {
  name: 'localized-404-files',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const localized = SITE_LOCALES.filter((locale) => locale !== DEFAULT_SITE_LOCALE);
      for (const locale of localized) {
        await rename(new URL(`${locale}/404/index.html`, dir), new URL(`${locale}/404.html`, dir));
        await rm(new URL(`${locale}/404/`, dir), { recursive: true });
      }
    },
  },
};

export default defineConfig({
  site: SITE_URL,
  fonts: FONT_FAMILIES,
  integrations: [
    localizedRoutes({
      locales: SITE_LOCALES,
      defaultLocale: DEFAULT_SITE_LOCALE,
      routes: LOCALIZED_ROUTES,
      missingRouteBehavior: (route, locale) =>
        ENGLISH_ONLY_ROUTE_PREFIXES.some((prefix) => route.startsWith(prefix)) &&
        locale !== DEFAULT_SITE_LOCALE
          ? 'ignore'
          : 'use_default',
    }),
    react(),
    sitemap(),
    localizedNotFoundFiles,
  ],
  // Fetches a link's page on hover or focus, so the view transition that follows has nothing to
  // wait for.
  prefetch: { prefetchAll: true },
  markdown: {
    processor: satteri({
      features: { directive: true },
      mdastPlugins: [FILE_TREE_PLUGIN, createStartRoutesPlugin(env.NPM_CREATE_AVAILABLE)],
    }),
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
