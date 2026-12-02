import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const localesRoot = fileURLToPath(new URL('../locales', import.meta.url));
const locales = readdirSync(localesRoot).toSorted();

function flattenKeys(value: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(value)
    .flatMap(([key, child]) => {
      const next = prefix ? `${prefix}.${key}` : key;
      if (typeof child === 'object' && child !== null && !Array.isArray(child)) {
        return flattenKeys(child as Record<string, unknown>, next);
      }
      return [next];
    })
    .toSorted();
}

describe('i18n catalogs', () => {
  it('ships identical namespaces across every locale', () => {
    const [base, ...rest] = locales;
    if (!base) {
      throw new Error('Expected at least one locale directory.');
    }

    const baseFiles = readdirSync(new URL(`../locales/${base}`, import.meta.url)).toSorted();

    for (const locale of rest) {
      const files = readdirSync(new URL(`../locales/${locale}`, import.meta.url)).toSorted();
      expect(files).toEqual(baseFiles);
    }
  });

  it('keeps identical nested keys across every locale for each namespace', () => {
    const [base, ...rest] = locales;
    if (!base) {
      throw new Error('Expected at least one locale directory.');
    }

    const namespaces = readdirSync(new URL(`../locales/${base}`, import.meta.url)).toSorted();

    for (const file of namespaces) {
      const baseJson = JSON.parse(readFileSync(join(localesRoot, base, file), 'utf8')) as Record<
        string,
        unknown
      >;
      const expectedKeys = flattenKeys(baseJson);

      for (const locale of rest) {
        const localeJson = JSON.parse(
          readFileSync(join(localesRoot, locale, file), 'utf8'),
        ) as Record<string, unknown>;
        expect(flattenKeys(localeJson)).toEqual(expectedKeys);
      }
    }
  });
});
