# @monostack-kit/i18n

Shared JSON translation catalogs consumed by `apps/api` (`@nestjs/i18n`) and product applications.

```text
locales/
  en/
    common.json
    emails.json
  fr/
    common.json
    emails.json
```

## Conventions

- One JSON file per namespace (`common`, `emails`, …) under `locales/<locale>/`.
- `en` is the reference locale; `tests/catalogs.spec.ts` fails if any locale drifts on namespaces or nested keys.
- In `apps/api`, `src/core/i18n/i18n.catalogs.ts` imports the catalogs with JSON import attributes (`with { type: 'json' }`) and binds them into `@nestjs/i18n`'s `InMemoryI18nLoader`, giving compile-time typed translation keys.
- `apps/showcase` keeps its own Paraglide catalogs for static marketing pages; product/transactional strings belong here.
