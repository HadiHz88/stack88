---
name: add-i18n-keys
description: Add translation keys or namespaces to @monostack-kit/i18n (for api, web, and mobile) or Paraglide JS (for apps/showcase), keeping locale parity and typed interpolation intact. Use when adding or editing user-facing copy or email strings.
---

# Add i18n Keys or Namespaces

This repo has **two** separate i18n systems — pick the right one for the target app.

## A. Product apps & API (`@monostack-kit/i18n`)

Used by `apps/api` (`@nestjs/i18n`), `apps/web` (`react-i18next`), and `apps/mobile` (`react-i18next`).

### Adding keys to an existing namespace (`common`, `auth`, `emails`, `errors`)

1. Add the key to **every** locale under `packages/i18n/locales/<locale>/<namespace>.json` (`en`, `fr` and `ar`).
2. Use **single-brace** `{var}` interpolation (not `{{var}}`) so `@nestjs/i18n` and `i18next` stay aligned.
3. A string with a `count` gets plural suffixes per locale: `_one`/`_other` in `en` and `fr`, and all six of `_zero`, `_one`, `_two`, `_few`, `_many`, `_other` in `ar` (Arabic says "one user" and "two users" without the digit, and switches noun forms at 3 and 11).
4. Arabic is right to left: write a numeric range with a hyphen (`{from}-{to}`), not an en dash, which reverses the numbers.
5. Run the parity test — `packages/i18n/src/catalogs.spec.ts` fails if namespaces or nested keys drift across locales, or a plural key misses a form its locale needs:
   ```bash
   pnpm --filter @monostack-kit/i18n test
   ```

### Adding a new namespace

1. Create `packages/i18n/locales/{en,fr,ar}/<ns>.json` with identical keys.
2. Register the namespace in each app that consumes it:
   - **`apps/web`**: import every locale's JSON file and add to `I18N_NAMESPACES` and `I18N_RESOURCES` in `apps/web/src/lib/i18n/i18n.constants.ts` (types flow automatically via `i18n.types.ts`).
   - **`apps/mobile`**: same in `apps/mobile/src/lib/i18n/i18n.constants.ts`.
   - **`apps/api`**: add to `AppTranslations` in `apps/api/src/core/i18n/i18n.types.ts` and `APP_CATALOGS` in `apps/api/src/core/i18n/i18n.constants.ts` (using `with { type: 'json' }`).

## B. Marketing site (`apps/showcase`, Paraglide JS)

`apps/showcase` is independent of `@monostack-kit/i18n`.

1. Edit `apps/showcase/src/i18n/translations/<locale>/<ns>.json` for both `en` and `fr`.
2. Use **double-brace** `{{var}}` interpolation (configured in `apps/showcase/project.inlang/settings.json`).
3. If adding a new namespace, register its `pathPattern` in `apps/showcase/project.inlang/settings.json`.
4. Never hand-edit `apps/showcase/src/.generated/` — rebuild (`pnpm --filter @monostack-kit/showcase build`) to regenerate Paraglide messages.

## Verify

```bash
pnpm --filter @monostack-kit/i18n test
pnpm check
```
