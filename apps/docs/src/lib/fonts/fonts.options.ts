import type { AstroUserConfig } from 'astro';

import { createInstalledFontProvider } from './installed-fonts.provider';

type Provider = ReturnType<typeof createInstalledFontProvider>;
type FontFamilies = NonNullable<
  AstroUserConfig<never, never, [Provider, Provider, Provider]>['fonts']
>;

const provider = createInstalledFontProvider();

// The stacks in src/styles/global.css order these families and end them with system fonts.
// Astro's own fallback is a system font resized to match, placed right after its family: it would
// take Arabic text before the Arabic family is tried, so it is off.
const shared = {
  provider,
  styles: ['normal'],
  fallbacks: [],
} satisfies Partial<FontFamilies[number]>;

export const FONT_FAMILIES = [
  {
    ...shared,
    name: 'Instrument Sans Variable',
    cssVariable: '--font-instrument-sans',
    weights: ['400 700'],
    subsets: ['latin', 'latin-ext'],
    options: { package: '@fontsource-variable/instrument-sans' },
  },
  {
    ...shared,
    name: 'Bricolage Grotesque Variable',
    cssVariable: '--font-bricolage-grotesque',
    weights: ['200 800'],
    subsets: ['latin', 'latin-ext', 'vietnamese'],
    options: { package: '@fontsource-variable/bricolage-grotesque', file: 'opsz.css' },
  },
  {
    ...shared,
    name: 'Noto Sans Arabic Variable',
    cssVariable: '--font-noto-sans-arabic',
    weights: ['100 900'],
    subsets: ['arabic', 'latin', 'latin-ext', 'math', 'symbols'],
    options: { package: '@fontsource-variable/noto-sans-arabic' },
  },
] satisfies FontFamilies;
