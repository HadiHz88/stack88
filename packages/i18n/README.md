# @monostack-kit/i18n

Shared JSON translation catalogs and tiny zero-dependency translation helpers consumed by `apps/api`
(`@nestjs/i18n`), `apps/web`, and `apps/mobile`.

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
  index.ts        SUPPORTED_LOCALES, DEFAULT_LOCALE, matchLocale, interpolate, createTranslator
```

`tests/catalogs.spec.ts` enforces that every locale ships the exact same namespaces and nested keys.
`apps/showcase` intentionally keeps its own compile-time Paraglide catalogs so marketing pages ship
zero i18n runtime overhead.
