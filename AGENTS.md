# AGENTS.md

The working guide for this repo, and the part that is not obvious from the code. `README.md` covers
setup and tooling; each app and package README covers its own conventions — read the one you are
about to touch.

## Repository map

```text
apps/api        NestJS 12, ESM, Drizzle, better-auth
apps/web        React 19 + Vite 8, TanStack Router + Query
apps/showcase   Astro 7, en/fr through Paraglide JS
apps/admin      React + Vite scaffold, empty
apps/mobile     Expo scaffold, empty
infra           Pulumi program, no resources
packages        schemas (Zod contracts), ui, utils, ts-config, oxlint-config, tailwind-config
```

## Where code goes

**`apps/api/src`** — `api/<domain>/` one folder per domain, split by responsibility with the role in
the file name (`*.controller.ts`, `*.service.ts`, `*.loader.ts`, …); `core/` framework concerns and
capability ports, both with no domain knowledge (guard, filter, interceptor, pipe, `cache/`,
`email/`, `storage/`); `lib/<vendor>/` third-party integrations, one folder per SDK; `database/` the Drizzle
client and schema; `config/` the validated environment and the injectable config slices built from
it. Product tables live beside the domain that owns them and are re-exported from
`database/schema/index.ts`.

One domain reaches across those three folders on purpose, and which folder a file belongs in is
decided by what makes it change: `lib/<vendor>` when you swap the provider, `core/<capability>` when
the app's contract for it changes, `api/<domain>` when a route changes. Two `depcruise` rules hold
the arrows down — `api/` may not import `lib/`, and `core/` may not import `api/`. `core/` importing
`lib/` is the binding, and is the point.

**`apps/web/src`** — `routes/` is URL structure only and composes features, never implements them;
`features/<domain>/{api,components,hooks,model,utils,queries,store}` is where product code goes, one
concern per folder; `shared/` is for genuinely cross-feature UI; `lib/` for app-wide infrastructure
(env, API client).

**`apps/showcase/src`** — `i18n/` locale config, catalogs and routing helpers; `features/<domain>/`
schema, data reads and components for one domain; `content/` and `content.config.ts` the collections;
`lib/` cross-feature helpers; `layouts/` html shells; `pages/` one file per locale.

**Boundaries** (enforced by `pnpm depcruise`, so a violation fails the build):

- Packages never import apps. Apps never import each other.
- Nothing app-specific goes in a package. Promote code out of an app only when a second app needs it.
- In `apps/api`, a domain reads a capability from `core/`, never the SDK behind it in `lib/`.
- `$/*` resolves to `./src/*` in `apps/web` and `apps/showcase`. Use it for every cross-folder
  import; keep relative imports for siblings in one folder. In `apps/web` the alias is declared in
  three files that must stay in sync (`tsconfig.json`, `vite.config.ts`, `vitest.config.ts`) — and in
  `tsconfig.depcruise.json` at the root, which lists every app declaring it.

## Commands and the quality bar

`pnpm check` must pass before anything is committed: `format:check`, `lint`, `build`, `typecheck`,
`test`, `knip`, `depcruise`. CI runs the same seven steps as parallel jobs. While iterating, filter
to one workspace (`pnpm --filter @monostack-kit/web typecheck`), then run the whole gate once at
the end.

Postgres and Redis come from `compose.yaml` at the root: `pnpm services:up` starts both and waits
until they answer, `pnpm services:down` stops them. Nothing else in the repo needs Docker.

Tests are **unit-only**: Vitest, no database, no network — CI has neither. Pure helpers, pipes,
filters, i18n and content helpers are worth testing; framework wiring is not. Do not add e2e tests,
fixtures against a live database, or anything that needs a server running. Never leave a dev server
running after verifying something by hand, and bring the containers back down with
`pnpm services:down`.

## Style

Prettier owns formatting: 100 columns, single quotes, trailing commas. Import groups are builtins,
third-party, `@monostack-kit/*`, then `$paraglide/*` and `$/*`, then relative — the plugin does this,
do not hand-sort. PascalCase components, `useCamelCase` hooks, camelCase functions, role-suffixed
server files (`users.service.ts`).

Comments: **default to none**. Code needing a sentence to be understood usually needs a better name
or a smaller function. Write one only when it carries what the code cannot — a non-obvious
constraint, an ordering requirement, a library quirk, the reason a branch exists. Why, never what.
English only. Never write JSDoc that restates the identifier below it, narration of a change ("now
also handles…"), or commented-out code.

The bar is whether a plausible refactor would silently break something — reordering two calls,
deleting a branch that looks dead, dropping an argument that looks redundant. If it would not, the
explanation belongs in the app README, and a behaviour worth protecting belongs in a test, which a
comment cannot enforce. The READMEs are long on purpose so the source can stay bare: roughly twenty
comments across the repo is the expected order of magnitude, not a target to fill. Triple-slash
`/// <reference>` lines are compiler directives, not comments — leave them alone.

## Rules that are easy to get wrong

- **A route's Zod schema goes on the parameter**, not in a hand-rolled pipe:
  `@Body({ schema: createPostSchema })`. Nest 12 reads it for validation (the global pipe in
  `core/pipes`) and `@nestjs/swagger` reads the same metadata to document the body, so one
  declaration covers both. `standardSchema:` on `@ApiOkResponse` does the same for responses.
- **Zod 4 only.** Top-level `z.email()`, `z.uuid()`, `z.url()`, `z.iso.datetime()` — not
  `z.string().email()`. `{ error: '…' }`, not `{ message: '…' }`. `z.enum([...])`, not
  `z.nativeEnum`.
- **Environment access goes through the app's own `env.ts`** (`apps/api/src/config/env.ts`,
  `apps/web/src/lib/env.ts`). Both validate with Zod at import time so a bad variable stops the
  process at startup. Reaching for `process.env` or `import.meta.env` anywhere else breaks that
  guarantee. A new variable is added to the schema _and_ to the app's `.env.example` — a test in
  `apps/api` fails when the two drift.
- **A capability with more than one provider is a port in `core/<capability>`**: an abstract class
  that doubles as the injection token, one provider per implementation in `lib/<vendor>`, and a
  module that reads its config slice and builds the selected one in a `useFactory`. Providers are
  built by that factory, not by the container, so they take a plain options object rather than
  `@Inject`-ing a slice. Every capability defaults to a provider needing no credentials, and choosing
  another makes its variables required in `env.schema.ts`. `core/cache`, `core/email` and
  `core/storage` are the worked examples; `apps/api/README.md` has the steps for adding a provider.
- **In `apps/api`, a service reads a config slice, not `env`.** `config/*.config.ts` register one
  narrow object each through `@nestjs/config`'s `registerAs`; the owning module imports
  `ConfigModule.forFeature(...)` and the constructor injects `ConfigType<typeof thatConfig>`. Only
  the slices themselves — and `lib/observe`, which has to decide whether to register before the
  container exists — import `env` directly.
- **Cross-app contracts live in `@monostack-kit/schemas`**, not in an app. Consumers resolve its
  `dist`, so rebuild after changing it (`pnpm dev` at the root watches it). The exception is the
  session user in `apps/web`, which is typed from the better-auth client's inference — better-auth
  owns that shape.
- **Generated files are never hand-edited**: `apps/web/src/routeTree.gen.ts` (committed, rewritten on
  every dev and build run), `apps/api/src/database/schema/auth.ts` (`pnpm auth:generate`), anything
  under `src/.generated/`. Change the source and regenerate.
- **oxlint config files must be named `.oxlintrc.json`.** oxlint 1.x auto-discovers only that name
  and the lint scripts pass no `--config`. Any other name is silently ignored and the lint passes
  while checking nothing.
- **pnpm 11 shadows `clean`**: use `pnpm --filter <app> run clean`. The root `pnpm clean` is fine.

## Keep it simple

The standing instruction for the whole repo. Every file added is either used now or the obvious,
documented seam for the next step: no speculative abstractions, no layers with one implementation, no
dependency that saves five lines. When torn between two options, take the smaller one and write one
sentence in the relevant README about the bigger one being the upgrade path — the "Deliberately left
out" sections of the app READMEs are where that goes. New dependencies: prefer none, then the
smallest well-maintained one, and check its peer ranges tolerate this stack (Nest 12, Vite 8,
Astro 7, TypeScript 6).

## Commits

Short conventional one-line subjects, imperative, with an optional scope:
`feat(api): add the drizzle client module`, `docs: document the tooling`, `chore: ignore dist`. No
body unless it genuinely carries something, **no trailers of any kind** — no `Co-Authored-By`, no
generated-with footer. Split unrelated changes into separate small commits rather than one blob.

## Reference repos

Two of the owner's repos are the source of these conventions. Read them for the shape of a pattern,
not for its volume — ours are deliberately trimmed, and a pattern from there is only worth porting
when something here already needs it.

- `/Users/hadihijazi/Desktop/Poyesis/apamea` — NestJS domain layout (`src/api/<domain>` split by
  role, `src/core`, `src/lib`, `src/database`) and the React/TanStack Router frontend
  (`features/<domain>` folders, layout routes, `$/*`). Its `AGENTS.md` is the long-form version of
  this file.
- `/Users/hadihijazi/Me/hadihz.me` — Astro i18n (a single `src/i18n/config.ts` source of truth,
  namespaced Paraglide catalogs, `useMessages(locale)`, never `setLocale()`) and content collections
  (`content.config.ts` as a manifest, localized entry ids read through `byLocale`).

Their Prettier settings differ from ours (double quotes, tabs, other widths). **Ours wins.**
