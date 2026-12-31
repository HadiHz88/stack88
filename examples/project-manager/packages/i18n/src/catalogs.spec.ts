import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const localesRoot = fileURLToPath(new URL('../locales', import.meta.url));
const locales = readdirSync(localesRoot).toSorted();

const PLURAL_SUFFIX = /_(?:zero|one|two|few|many|other)$/;
const PLURAL_SAMPLES = Array.from({ length: 201 }, (_, count) => count);

// i18next picks `key_<category>` from Intl.PluralRules, so a locale needs the categories its own
// rules reach for everyday counts (French "many" only starts at a million).
function pluralCategories(locale: string): string[] {
  const rules = new Intl.PluralRules(locale);

  return [...new Set(PLURAL_SAMPLES.map((count) => rules.select(count)))].toSorted();
}

function pluralForms(keys: readonly string[]): Map<string, string[]> {
  const forms = new Map<string, string[]>();

  for (const key of keys) {
    const match = PLURAL_SUFFIX.exec(key);

    if (match !== null) {
      const base = key.slice(0, match.index);
      forms.set(base, [...(forms.get(base) ?? []), match[0].slice(1)].toSorted());
    }
  }

  return forms;
}

function baseKeys(keys: readonly string[]): string[] {
  return [...new Set(keys.map((key) => key.replace(PLURAL_SUFFIX, '')))].toSorted();
}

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

function readKeys(locale: string, file: string): string[] {
  const json = JSON.parse(readFileSync(join(localesRoot, locale, file), 'utf8')) as Record<
    string,
    unknown
  >;

  return flattenKeys(json);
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
      const expectedKeys = baseKeys(flattenKeys(baseJson));

      for (const locale of rest) {
        const localeJson = JSON.parse(
          readFileSync(join(localesRoot, locale, file), 'utf8'),
        ) as Record<string, unknown>;
        expect(baseKeys(flattenKeys(localeJson))).toEqual(expectedKeys);
      }
    }
  });

  // A key counts as plural once any locale gives it plural forms, so a locale that ships it as a
  // plain string is caught too.
  it('gives every plural key the forms its locale uses', () => {
    for (const file of readdirSync(join(localesRoot, locales[0] ?? ''))) {
      const formsByLocale = new Map(
        locales.map((locale) => [locale, pluralForms(readKeys(locale, file))]),
      );
      const pluralKeys = new Set([...formsByLocale.values()].flatMap((forms) => [...forms.keys()]));

      for (const [locale, forms] of formsByLocale) {
        const expected = pluralCategories(locale);

        for (const key of pluralKeys) {
          const found = (forms.get(key) ?? []).filter((form) => expected.includes(form));

          expect({ locale, file, key, forms: found }).toEqual({
            locale,
            file,
            key,
            forms: expected,
          });
        }
      }
    }
  });
});
