import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { DEFAULT_SHOWCASE_LOCALE, SHOWCASE_LOCALES } from '$/i18n/i18n.constants';

const translationsRoot = new URL('translations/', import.meta.url);

const PLURAL_SUFFIX = /_(?:zero|one|two|few|many|other)$/;
const PLURAL_SAMPLES = Array.from({ length: 201 }, (_, count) => count);

function namespaces(locale: string): string[] {
  return readdirSync(new URL(`${locale}/`, translationsRoot)).toSorted();
}

function flattenKeys(value: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(value).flatMap(([key, child]) => {
    const next = prefix ? `${prefix}.${key}` : key;
    return typeof child === 'object' && child !== null
      ? flattenKeys(child as Record<string, unknown>, next)
      : [next];
  });
}

function readKeys(locale: string, file: string): string[] {
  const json = readFileSync(new URL(`${locale}/${file}`, translationsRoot), 'utf8');
  return flattenKeys(JSON.parse(json) as Record<string, unknown>);
}

function baseKeys(keys: readonly string[]): string[] {
  return [...new Set(keys.map((key) => key.replace(PLURAL_SUFFIX, '')))].toSorted();
}

// Paraglide picks `key_<category>` with Intl.PluralRules and falls back to the bare key name when a
// category is missing, so a locale needs every category its rules reach for everyday counts.
function pluralCategories(locale: string): string[] {
  const rules = new Intl.PluralRules(locale);
  return [...new Set(PLURAL_SAMPLES.map((count) => rules.select(count)))].toSorted();
}

describe('src/i18n/translations', () => {
  it('ships the same namespaces and keys in every locale', () => {
    const expected = namespaces(DEFAULT_SHOWCASE_LOCALE);

    for (const locale of SHOWCASE_LOCALES) {
      expect(namespaces(locale)).toEqual(expected);

      for (const file of expected) {
        expect({ locale, file, keys: baseKeys(readKeys(locale, file)) }).toEqual({
          locale,
          file,
          keys: baseKeys(readKeys(DEFAULT_SHOWCASE_LOCALE, file)),
        });
      }
    }
  });

  it('gives every plural key the forms its locale uses', () => {
    for (const locale of SHOWCASE_LOCALES) {
      const expected = pluralCategories(locale);

      for (const file of namespaces(locale)) {
        const pluralKeys = readKeys(locale, file).filter((key) => PLURAL_SUFFIX.test(key));

        for (const base of baseKeys(pluralKeys)) {
          const forms = pluralKeys
            .filter((key) => key.replace(PLURAL_SUFFIX, '') === base)
            .map((key) => key.slice(key.lastIndexOf('_') + 1))
            .filter((form) => expected.includes(form))
            .toSorted();

          expect({ locale, key: base, forms }).toEqual({ locale, key: base, forms: expected });
        }
      }
    }
  });
});
