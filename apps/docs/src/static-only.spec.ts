import { readdir, readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

// The site ships no JavaScript: React renders the @stack88/ui icons at build time only.
describe('static output', () => {
  it('hydrates no component', async () => {
    const files = await readdir(new URL('./', import.meta.url), { recursive: true });
    const astroFiles = files.filter((file) => file.endsWith('.astro'));

    const hydrated = [];
    for (const file of astroFiles) {
      const source = await readFile(new URL(file, import.meta.url), 'utf8');
      if (/\sclient:[a-z]/.test(source)) {
        hydrated.push(file);
      }
    }

    expect(hydrated).toEqual([]);
  });
});
