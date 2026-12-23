# @stack88/i18n

Shared JSON translation catalogs and locale constants consumed by `apps/api` (`@nestjs/i18n`),
`apps/web` (`i18next` + `react-i18next`), and `apps/mobile` (`i18next` + `react-i18next`).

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
  fr/ ar/         the same files
src/
  index.ts        SUPPORTED_LOCALES, DEFAULT_LOCALE, Locale, LocaleDirection, isLocale,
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

## Error copy

`errors.json` is the copy the API sends in error envelopes, read only by `apps/api`. Its own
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

`apps/showcase` intentionally keeps its own compile-time Paraglide catalogs so marketing pages ship
zero i18n runtime overhead.
