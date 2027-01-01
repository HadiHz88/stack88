# @stack88/i18n

Shared JSON translation catalogs and locale constants consumed by the API (`@nestjs/i18n`)
and the client apps (`i18next` + `react-i18next`).

## Layout

```text
locales/
  en/
    common.json   shared UI chrome, labels, and generic errors
    auth.json     sign-in, sign-up, password reset, and signed-in copy
    users.json    the user record: profile, profile image, roles and the admin users screen
    posts.json    the posts example: list, reader, editor and the categories screen
    emails.json   transactional email copy (single-brace `{var}` placeholders)
    errors.json   API error messages: `codes.<ERROR_CODE>` and `validation.<zod issue code>`
  <locale>/       the same files for every other language
src/
  index.ts        SUPPORTED_LOCALES, DEFAULT_LOCALE, HAS_LOCALE_CHOICE, Locale, LocaleDirection, isLocale,
                  matchLocale, localeDirection
```

Both `@nestjs/i18n` and `i18next` (configured with `interpolation: { prefix: '{', suffix: '}' }`)
consume the exact same single-brace `{var}` catalogs. `src/catalogs.spec.ts` enforces that every
locale ships identical namespaces and nested keys.

Counted strings use i18next's plural suffixes, and each locale ships the forms its own plural rules
need: `_one` and `_other` in English and French, all six (`_zero`, `_one`, `_two`, `_few`, `_many`,
`_other`) in Arabic. The catalog test compares keys with the suffix removed and checks every plural
key against `Intl.PluralRules` for its locale, so a missing Arabic form fails it. A key that is
plural in any locale must be plural in all of them: a plain Arabic string beside English `_one` and
`_other` fails too.

`localeDirection(locale)` returns `'rtl'` for Arabic and `'ltr'` otherwise; the web app writes it to
`<html dir>`, and the API to that of every email. In Arabic copy, write a numeric range with a
hyphen (`{from}-{to}`): an en dash is direction-neutral and reverses the numbers in a right-to-left
line.

## Languages

`SUPPORTED_LOCALES` in `src/locale.constants.ts` lists the project's languages, and `locales/` holds a
folder for each. English always stays: it is the fallback, and the types of every key come from its
files. With English alone, `HAS_LOCALE_CHOICE` is false and the apps hide their language switchers.

To add a language, German for example:

1. Copy `locales/en` to `locales/de` and translate the files, with every plural form German needs.
2. Add `'de'` to `SUPPORTED_LOCALES`, and to `RTL_LOCALES` if it runs right to left and is not there.
3. Import the files beside the English ones wherever an app lists its catalogs, in its
   `i18n.constants.ts`: `APP_CATALOGS` in the API, `I18N_RESOURCES` in the client apps. A forgotten
   app fails its typecheck.

To remove one, undo the same three steps.

## Error copy

`errors.json` is the copy the API sends in error envelopes, read only by the API. Its own
namespace keeps the API's dictionary apart from the apps' UI copy in `common`, `auth` and `users`, which
the API never sends.

- `codes` holds one message per `ERROR_CODES` entry of `@stack88/schemas`, keyed by the code
  itself: `errors.codes.NOT_FOUND`. There is no mapping table to keep in sync; the API types
  `errors.codes.${ErrorCode}` against the English catalog, so a code without copy fails its
  typecheck.
- `validation` holds one message per Zod issue code, optionally per `format` or `origin`
  (`invalid_format.email`, `too_small.string`), with `invalid` as the fallback. Write them for a
  field without naming it: the envelope carries the field path next to the message.
- Copy a client shows on its own (network and offline errors, better-auth codes) stays in `common`
  and `auth`: the API cannot send it.

Clients branch on `errorCode` and show `message`. The code is stable and language-independent;
the message is for people and may change with the copy.

Astro sites keep their own compile-time Paraglide catalogs instead, so marketing pages ship zero i18n
runtime overhead.
