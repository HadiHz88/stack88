import type { I18nCatalog, I18nCatalogs } from '@nestjs/i18n';

import { PLURAL_KEY_PATTERN } from './i18n.constants.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// The shared catalogs write plurals the i18next way (`key_one`, `key_other`) for web and mobile;
// @nestjs/i18n only reads them as one `key: { one, other }` leaf.
export function foldPluralKeys(catalog: Readonly<Record<string, unknown>>): I18nCatalog {
  const folded: I18nCatalog = {};

  for (const [key, value] of Object.entries(catalog)) {
    if (isRecord(value)) {
      folded[key] = foldPluralKeys(value);
      continue;
    }

    if (typeof value !== 'string') {
      continue;
    }

    const groups = PLURAL_KEY_PATTERN.exec(key)?.groups;
    const base = groups?.['base'];
    const category = groups?.['category'];

    if (base === undefined || category === undefined) {
      folded[key] = value;
      continue;
    }

    const forms = folded[base];
    folded[base] = { ...(isRecord(forms) ? forms : {}), [category]: value };
  }

  return folded;
}

export function foldCatalogs(
  catalogs: Readonly<Record<string, Readonly<Record<string, unknown>>>>,
): I18nCatalogs {
  return Object.fromEntries(
    Object.entries(catalogs).map(([locale, catalog]) => [locale, foldPluralKeys(catalog)]),
  );
}
