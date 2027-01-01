---
title: 'Translations'
description: 'Give the feature its own namespace in English, French and Arabic, with every plural form, and register it in both apps.'
section: 'Tutorial'
order: 4
---

Every string a person reads comes from `packages/i18n`, in three languages. The web and mobile apps
read the same catalogs, so the copy for notes is written once, here, before either screen exists.

## A namespace for the feature

The catalogs are split into namespaces, one JSON file per namespace per locale: `common`, `auth`,
`users`, `emails` and `errors`. A feature with a dozen strings of its own gets its own namespace
rather than a corner of `common`. Create `notes.json` in each of the three locale folders, or in the ones your
project has: skip a language you left out when you created it.

### English

```json title="packages/i18n/locales/en/notes.json"
{
  "title": "Notes",
  "subtitle": "Write something down. Only you can see your notes.",
  "count_one": "{count} note",
  "count_other": "{count} notes",
  "empty": "No notes yet. Write your first one above.",
  "loadError": "Your notes could not be loaded.",
  "fields": {
    "title": "Title",
    "body": "Note"
  },
  "form": {
    "submit": "Add note",
    "submitting": "Adding…"
  },
  "validation": {
    "titleRequired": "Give the note a title.",
    "tooLong_one": "Use at most {count} character.",
    "tooLong_other": "Use at most {count} characters."
  },
  "created": "Note added.",
  "deleted": "Note deleted.",
  "delete": "Delete",
  "deleteLabel": "Delete “{title}”"
}
```

Placeholders take single braces, `{count}`, not i18next's default `{{count}}`. The API reads the
same files through `@nestjs/i18n`, which uses single braces, and the apps configure i18next to
match.

### French

```json title="packages/i18n/locales/fr/notes.json"
{
  "title": "Notes",
  "subtitle": "Notez quelque chose. Vous seul voyez vos notes.",
  "count_one": "{count} note",
  "count_other": "{count} notes",
  "empty": "Aucune note pour l’instant. Écrivez la première ci-dessus.",
  "loadError": "Vos notes n’ont pas pu être chargées.",
  "fields": {
    "title": "Titre",
    "body": "Note"
  },
  "form": {
    "submit": "Ajouter la note",
    "submitting": "Ajout…"
  },
  "validation": {
    "titleRequired": "Donnez un titre à la note.",
    "tooLong_one": "Utilisez au plus {count} caractère.",
    "tooLong_other": "Utilisez au plus {count} caractères."
  },
  "created": "Note ajoutée.",
  "deleted": "Note supprimée.",
  "delete": "Supprimer",
  "deleteLabel": "Supprimer « {title} »"
}
```

French uses the same two plural forms as English, but its rules differ: zero takes the singular,
so `{ count: 0 }` reads "0 note".

### Arabic

```json title="packages/i18n/locales/ar/notes.json"
{
  "title": "الملاحظات",
  "subtitle": "دوِّن ما تريد. ملاحظاتك لا يراها أحد غيرك.",
  "count_zero": "لا توجد ملاحظات",
  "count_one": "ملاحظة واحدة",
  "count_two": "ملاحظتان",
  "count_few": "{count} ملاحظات",
  "count_many": "{count} ملاحظة",
  "count_other": "{count} ملاحظة",
  "empty": "لا توجد ملاحظات بعد. اكتب أولى ملاحظاتك في الأعلى.",
  "loadError": "تعذّر تحميل ملاحظاتك.",
  "fields": {
    "title": "العنوان",
    "body": "الملاحظة"
  },
  "form": {
    "submit": "أضف الملاحظة",
    "submitting": "جارٍ الإضافة…"
  },
  "validation": {
    "titleRequired": "أعطِ الملاحظة عنوانًا.",
    "tooLong_zero": "استخدم {count} حرف على الأكثر.",
    "tooLong_one": "استخدم حرفًا واحدًا على الأكثر.",
    "tooLong_two": "استخدم حرفَين على الأكثر.",
    "tooLong_few": "استخدم {count} أحرف على الأكثر.",
    "tooLong_many": "استخدم {count} حرفًا على الأكثر.",
    "tooLong_other": "استخدم {count} حرف على الأكثر."
  },
  "created": "أُضيفت الملاحظة.",
  "deleted": "حُذفت الملاحظة.",
  "delete": "حذف",
  "deleteLabel": "حذف «{title}»"
}
```

## Plural forms

i18next picks a key's plural form from `Intl.PluralRules` for the current locale, and appends it as
a suffix: `count_one`, `count_other`. You never choose the form in code. You pass `count`, and the
catalog holds every form the language needs.

English and French need two. Arabic needs six:

| Form    | Counts              | `count`         |
| ------- | ------------------- | --------------- |
| `zero`  | 0                   | لا توجد ملاحظات |
| `one`   | 1                   | ملاحظة واحدة    |
| `two`   | 2                   | ملاحظتان        |
| `few`   | 3–10, 103–110, …    | 3 ملاحظات       |
| `many`  | 11–99, 111–199, …   | 11 ملاحظة       |
| `other` | 100–102, 200–202, … | 100 ملاحظة      |

Arabic says "one note" and "two notes" without the digit, so `count_one` and `count_two` leave
`{count}` out. The noun changes form at 3 and again at 11, which is why `few` and `many` differ.
The title limit, 120, falls in `many`, so the Arabic error for a long title reads
`استخدم 120 حرفًا على الأكثر.`

### Write numbers so they read right to left

Arabic runs right to left. A numeric range written with an en dash, `{from}–{to}`, is reversed by
the bidirectional algorithm; write it with a hyphen, `{from}-{to}`, in Arabic copy. The notes
catalog has no ranges, but the next feature might.

## The parity test

`packages/i18n/src/catalogs.spec.ts` fails when the locales disagree. It checks that every locale
has the same namespace files, the same nested keys once plural suffixes are removed, and every
plural form its own rules reach for everyday counts. Leave out `count_few` in Arabic, or add a key
to English alone, and the test fails:

```sh
pnpm --filter @stack88/i18n test
```

## Register the namespace

Each app imports the catalogs it uses by name. Add `notes` in the web app:

```ts title="apps/web/src/lib/i18n/i18n.constants.ts"
import type { Locale } from '@stack88/i18n';
import arAuth from '@stack88/i18n/locales/ar/auth.json';
import arCommon from '@stack88/i18n/locales/ar/common.json';
import arNotes from '@stack88/i18n/locales/ar/notes.json';
import arUsers from '@stack88/i18n/locales/ar/users.json';
import enAuth from '@stack88/i18n/locales/en/auth.json';
import enCommon from '@stack88/i18n/locales/en/common.json';
import enNotes from '@stack88/i18n/locales/en/notes.json';
import enUsers from '@stack88/i18n/locales/en/users.json';
import frAuth from '@stack88/i18n/locales/fr/auth.json';
import frCommon from '@stack88/i18n/locales/fr/common.json';
import frNotes from '@stack88/i18n/locales/fr/notes.json';
import frUsers from '@stack88/i18n/locales/fr/users.json';

export const LOCALE_STORAGE_KEY = 'stack88:locale';
export const I18N_DEFAULT_NS = 'common' as const;
export const I18N_NAMESPACES = ['common', 'auth', 'users', 'notes'] as const;
export const I18N_INTERPOLATION_PREFIX = '{';
export const I18N_INTERPOLATION_SUFFIX = '}';

export const I18N_RESOURCES = {
  en: { common: enCommon, auth: enAuth, users: enUsers, notes: enNotes },
  fr: { common: frCommon, auth: frAuth, users: frUsers, notes: frNotes },
  ar: { common: arCommon, auth: arAuth, users: arUsers, notes: arNotes },
} as const satisfies Record<Locale, Record<(typeof I18N_NAMESPACES)[number], object>>;
```

Make the same three changes in `apps/mobile/src/lib/i18n/i18n.constants.ts`: the three imports,
`'notes'` in `I18N_NAMESPACES`, and `notes` in each locale of `I18N_RESOURCES`. Leave a
locale out and the app's typecheck fails.

### Keys are typed

Each app's `i18n.types.ts` types i18next from the English resources. `t('fields.title')` with the
`notes` namespace compiles, and a typo in a key does not. A key with plural forms is called by its
base name with a `count`: `t('count', { count: 3 })`.

The API needs no change. Its error messages come from the `errors` namespace, which already has a
message for every Zod issue code, so a rejected note is explained in the caller's language without
a line of notes-specific copy.

With the copy in place, build the first screen: [the web feature](/docs/tutorial/web-feature/).
