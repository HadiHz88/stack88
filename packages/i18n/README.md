# @monostack-kit/i18n

Shared JSON translation catalogs and locale constants consumed by `apps/api` (`@nestjs/i18n`),
`apps/web` (`i18next` + `react-i18next`), and `apps/mobile` (`i18next` + `react-i18next`).

## Layout

```text
locales/
  en/
    common.json   shared UI chrome, labels, and generic errors
    auth.json     sign-in, sign-up, password reset, and signed-in copy
    emails.json   transactional email copy (single-brace `{var}` placeholders)
  fr/ ar/         the same three files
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
key against `Intl.PluralRules` for its locale, so a missing Arabic form fails it.

`localeDirection(locale)` returns `'rtl'` for Arabic and `'ltr'` otherwise; the web app writes it to
`<html dir>` and the API to the wrapper of every email. In Arabic copy, write a numeric range with a
hyphen (`{from}-{to}`): an en dash is direction-neutral and reverses the numbers in a right-to-left
line.

`apps/showcase` intentionally keeps its own compile-time Paraglide catalogs so marketing pages ship
zero i18n runtime overhead.
