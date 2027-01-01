import type { SnippetEdits } from './transforms.types.js';

export const SHOWCASE_SETTINGS = 'apps/showcase/project.inlang/settings.json';

export const LANGUAGE_FOLDERS = [
  'packages/i18n/locales',
  'apps/showcase/src/i18n/translations',
  'apps/showcase/src/content/posts',
] as const;

// Each imports `<language><Namespace>` catalogs and lists them on one line per language.
export const CATALOG_LISTS = [
  'apps/api/src/core/i18n/i18n.constants.ts',
  'apps/web/src/lib/i18n/i18n.constants.ts',
  'apps/mobile/src/lib/i18n/i18n.constants.ts',
] as const;

export const LOCALE_LISTS = [
  'packages/i18n/src/locale.constants.ts',
  'apps/showcase/src/i18n/i18n.constants.ts',
] as const;

// Every other spec loops over the project's languages. These two pin Arabic's six plural forms.
export const LANGUAGE_EDITS: Readonly<Record<string, SnippetEdits>> = {
  fr: {
    'apps/showcase/src/i18n/i18n.constants.ts': [[/ {2}fr: .*\n/, '']],
    'apps/showcase/src/i18n/routes.constants.ts': [[/ {4}fr: .*\n/, '']],
  },
  ar: {
    'apps/showcase/src/i18n/i18n.constants.ts': [[/ {2}ar: .*\n/, '']],
    'apps/showcase/src/i18n/routes.constants.ts': [[/ {4}ar: .*\n/, '']],
    'apps/api/src/core/pipes/validation.factory.spec.ts': [
      [
        / {2}it\.each\(\[\n {4}\[1, [\s\S]*?'picks the Arabic plural form [\s\S]*?\n {2}\}\);\n\n/,
        '',
      ],
    ],
    'apps/web/src/lib/i18n/i18n.spec.ts': [
      [/\n {2}it\('switches the document to right to left for Arabic [\s\S]*?\n {2}\}\);\n/, ''],
    ],
  },
};
