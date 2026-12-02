import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

import { DEFAULT_SHOWCASE_LOCALE, SHOWCASE_LOCALES } from './src/i18n/i18n.constants';

export default defineConfig({
  i18n: {
    locales: [...SHOWCASE_LOCALES],
    defaultLocale: DEFAULT_SHOWCASE_LOCALE,
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [
      tailwindcss(),
      paraglideVitePlugin({
        project: './project.inlang',
        outdir: './src/.generated/paraglide',
        emitTsDeclarations: true,
        outputStructure: 'message-modules',
        strategy: ['url', 'baseLocale'],
      }),
    ],
  },
});
