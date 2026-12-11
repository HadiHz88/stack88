import { fontProviders } from 'astro/config';

type NpmFontProvider = ReturnType<typeof fontProviders.npm>;
type ResolveFontOptions = Parameters<NpmFontProvider['resolveFont']>[0];
type ResolvedFont = Awaited<ReturnType<NpmFontProvider['resolveFont']>>;

// Fontsource names a file `<family>-<subset>-<axis>-<style>`, and the family part is the package's
// own name.
const SUBSET_PATTERN = /^(?<subset>.+)-[a-z]+-[a-z]+\.\w+$/;

function getSubset(fileUrl: string, packageName: string): string | undefined {
  const family = packageName.slice(packageName.lastIndexOf('/') + 1);
  const fileName = fileUrl.slice(fileUrl.lastIndexOf('/') + 1);
  if (!fileName.startsWith(`${family}-`)) {
    return undefined;
  }
  return SUBSET_PATTERN.exec(fileName.slice(family.length + 1))?.groups?.['subset'];
}

/**
 * Astro's npm provider over the installed `@fontsource-variable/*` packages, so a build needs no
 * network. It returns every face of a package without saying which subset each one is; this keeps
 * the subsets a family asks for and labels them, which the preload filter in RootLayout relies on.
 */
export function createInstalledFontProvider(): NpmFontProvider {
  const provider = fontProviders.npm({ remote: false });

  async function resolveFont(options: ResolveFontOptions): Promise<ResolvedFont> {
    const resolved = await provider.resolveFont(options);
    const packageName = options.options?.package;
    if (!resolved || !packageName) {
      return resolved;
    }

    const fonts = resolved.fonts.flatMap((font) => {
      const file = font.src.find((source) => 'url' in source);
      const subset = file ? getSubset(file.url, packageName) : undefined;
      if (!subset) {
        return [font];
      }
      return options.subsets.includes(subset) ? [{ ...font, meta: { ...font.meta, subset } }] : [];
    });

    return { fonts };
  }

  return { ...provider, resolveFont };
}
