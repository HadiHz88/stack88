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
  fr/
    common.json
    auth.json
    emails.json
src/
  index.ts        SUPPORTED_LOCALES, DEFAULT_LOCALE, Locale, isLocale, matchLocale
```

Both `@nestjs/i18n` and `i18next` (configured with `interpolation: { prefix: '{', suffix: '}' }`)
consume the exact same single-brace `{var}` catalogs. `tests/catalogs.spec.ts` enforces that every
locale ships identical namespaces and nested keys.

`apps/showcase` intentionally keeps its own compile-time Paraglide catalogs so marketing pages ship
zero i18n runtime overhead.
