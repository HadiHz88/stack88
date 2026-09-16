import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

import { defaultLocale, locales } from './src/i18n/config';

export default defineConfig({
  i18n: {
    locales: [...locales],
    defaultLocale,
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
