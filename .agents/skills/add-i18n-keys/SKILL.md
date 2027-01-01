---
name: add-i18n-keys
description: Add translation keys or namespaces to @stack88/i18n (for the API and the client apps) or Paraglide JS (for apps/showcase and apps/docs) in every language of the project, keeping locale parity and typed interpolation intact. Use when adding or editing user-facing copy or email strings.
---

# Add i18n Keys or Namespaces

The product apps and the Astro sites have separate i18n systems: pick the right one for the target app. The project's languages are the folders in `packages/i18n/locales/`.

## A. Product apps & API (`@stack88/i18n`)

Used by the API (`@nestjs/i18n`) and the client apps (`react-i18next`).

### Adding keys to an existing namespace (`common`, `auth`, `users`, `emails`, `errors`)

1. Add the key to **every** locale under `packages/i18n/locales/<locale>/<namespace>.json`.
2. Use **single-brace** `{var}` interpolation (not `{{var}}`) so `@nestjs/i18n` and `i18next` stay aligned.
3. A string with a `count` gets plural suffixes per locale, the ones its language uses: `_one`/`_other` in English and French, and all six of `_zero`, `_one`, `_two`, `_few`, `_many`, `_other` in Arabic (which says "one user" and "two users" without the digit, and switches noun forms at 3 and 11).
4. In a right-to-left language, write a numeric range with a hyphen (`{from}-{to}`), not an en dash, which reverses the numbers.
5. Run the parity test — `packages/i18n/src/catalogs.spec.ts` fails if namespaces or nested keys drift across locales, or a plural key misses a form its locale needs:
   ```bash
   pnpm --filter @stack88/i18n test
   ```

### Adding a new namespace

1. Create `packages/i18n/locales/<locale>/<ns>.json` for every locale with identical keys.
2. Register the namespace in each app that consumes it:
   - **`apps/web`**: import every locale's JSON file and add to `I18N_NAMESPACES` and `I18N_RESOURCES` in `apps/web/src/lib/i18n/i18n.constants.ts` (types flow automatically via `i18n.types.ts`).
   - **`apps/mobile`**: same in `apps/mobile/src/lib/i18n/i18n.constants.ts`.
   - **`apps/api`**: add the `en` file's type to `AppCatalogSource` in `apps/api/src/core/i18n/i18n.types.ts` and `APP_CATALOGS` in `apps/api/src/core/i18n/i18n.constants.ts` (using `with { type: 'json' }`).

## B. Astro sites (`apps/showcase` and `apps/docs`, Paraglide JS)

Both sites are built the same way and are independent of `@stack88/i18n`. Each has its own
catalogs, compiled by Paraglide JS through `@inlang/plugin-i18next`. English is the base, with
unprefixed URLs. The locales are set in `src/i18n/i18n.constants.ts`
(`SHOWCASE_LOCALES` / `SITE_LOCALES`) and mirrored in `project.inlang/settings.json`.

1. Add the key at the same nested path to every locale:
   `apps/<site>/src/i18n/translations/<locale>/<ns>.json`.
2. Use **double-brace** `{{var}}` interpolation (`variableReferencePattern` in
   `project.inlang/settings.json`).
3. Plurals use the same suffixes and the same forms per language as in A. Avoid any other underscore
   suffix in key names: the plugin reads `key_suffix` as a plural or context variant.
4. Read the message in `.astro` files through `getMessages(locale)` from `$/i18n/messages.utils`
   (`~/i18n/messages.utils` in `apps/docs`), keyed `<namespace>:<nested.key>`:
   `t['home:posts.heading']()`. Never call Paraglide's `setLocale()`.
5. For a new namespace, create the file in every locale folder and add its `pathPattern` entry
   in `apps/<site>/project.inlang/settings.json`.
6. Never hand-edit `apps/<site>/src/.generated/`; Paraglide rewrites it on `dev` and `build`.

In `apps/docs` the docs pages' markdown (`src/content/docs/` and `src/content/ui/`, served under
`/docs` and `/ui`) is English only and is not catalog copy. Every catalog key, the `docs`
namespace's navigation labels included, still goes in every locale.

`src/i18n/translations.spec.ts` fails when a locale misses a namespace, a key or a plural form,
and `src/i18n/settings.spec.ts` when `settings.json` and `i18n.constants.ts` disagree on locales.

## Writing the copy

A translation reads the way a professional product in that language would phrase it, not as a
word-for-word copy of the English. Take terms from established tech products in the language, keep
the tone and length close to the English, and rewrite the sentence when the literal version sounds
translated. In Arabic, use Modern Standard Arabic and keep product names, code and
URLs in Latin script.

## Verify

```bash
pnpm --filter @stack88/i18n test                                   # product apps & API
pnpm --filter @stack88/showcase test && pnpm --filter @stack88/docs test   # Astro sites
pnpm check
```
