import { describe, expect, it } from 'vitest';

import { createInstalledFontProvider } from './installed-fonts.provider';

async function resolveSubsets(
  packageName: string,
  familyName: string,
  weight: string,
  subsets: string[],
) {
  const provider = createInstalledFontProvider();
  await provider.init?.({
    root: new URL('../../../', import.meta.url),
    storage: {
      getItem: async <T>(_key: string, init?: () => T | Promise<T>) => (init ? await init() : null),
      setItem: () => undefined,
    },
    fetch: () => Promise.reject(new Error('the installed fonts need no network')),
  });

  const resolved = await provider.resolveFont({
    familyName,
    weights: [weight],
    styles: ['normal'],
    subsets,
    formats: ['woff2'],
    options: { package: packageName },
  });

  return resolved?.fonts.map((font) => font.meta?.subset);
}

describe('installed font provider', () => {
  it('keeps the subsets a family asks for and labels them', async () => {
    const subsets = await resolveSubsets(
      '@fontsource-variable/noto-sans-arabic',
      'Noto Sans Arabic Variable',
      '100 900',
      ['arabic', 'latin-ext'],
    );

    expect(subsets?.toSorted()).toEqual(['arabic', 'latin-ext']);
  });

  it('labels the subset the layout preloads', async () => {
    const subsets = await resolveSubsets(
      '@fontsource-variable/instrument-sans',
      'Instrument Sans Variable',
      '400 700',
      ['latin'],
    );

    expect(subsets).toEqual(['latin']);
  });
});
