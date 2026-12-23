import { readdir, readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const ISLANDS_FILE = 'features/ui-examples/components/UiExamples.astro';

// React renders at build time only, except for the live examples on the UI components page.
describe('static output', () => {
  it('hydrates nothing but the UI examples, and those only once they are in view', async () => {
    const files = await readdir(new URL('./', import.meta.url), { recursive: true });
    const astroFiles = files.filter((file) => file.endsWith('.astro'));

    const hydrated: Record<string, string[]> = {};
    for (const file of astroFiles) {
      const source = await readFile(new URL(file, import.meta.url), 'utf8');
      const directives = source.match(/\sclient:[a-z]+/g);
      if (directives) {
        hydrated[file] = [...new Set(directives.map((directive) => directive.trim()))];
      }
    }

    expect(hydrated).toEqual({ [ISLANDS_FILE]: ['client:visible'] });
  });
});
