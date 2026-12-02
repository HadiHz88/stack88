# AGENTS.md

The working guide for this repo, and the part that is not obvious from the code. `README.md` covers
setup, template usage, and tooling; each app and package README covers its own conventions — read
the one you are about to touch.

## Repository map

```text
apps/api        NestJS 12.6 (@nestjs/platform-node), ESM, SWC, Drizzle 1.0 RC, better-auth
apps/web        React 19 + Vite 8, TanStack Router + Query, @monostack-kit/i18n
apps/showcase   Astro 7, en/fr through Paraglide JS
apps/mobile     Expo 57 + React Native, @better-auth/expo, contracts & @monostack-kit/i18n
infra           Pulumi program, no resources
packages        schemas (Zod 4), contracts (REST descriptors), i18n (JSON catalogs + helpers), ui,
                utils, ts-config, oxlint-config, tailwind-config
```

## Where code goes

**`apps/api/src`** — `api/<domain>/` one folder per domain, split by responsibility with the role in
the file name (`*.controller.ts`, `*.service.ts`, `*.loader.ts`, …); `core/` framework concerns and
Nest module bindings with no domain knowledge (`auth/`, `cache/`, `i18n/`, `mail/`, `storage/`,
`filters/`, `interceptors/`, `pipes/`); `lib/<vendor>/` third-party integrations, one folder per SDK
(`better-auth/`, `observe/`, `swagger/`); `database/` `DatabaseModule`, the Drizzle factory, relations,
schema (`schema/columns.ts`, `schema/users.ts`, `schema/auth.ts`, `schema/index.ts`), and
standalone migrator; `config/` the validated environment and injectable config slices. Every table
lives under `database/schema/<table>.ts` (re-exported from `database/schema/index.ts`) so
`database/` stays acyclic and never imports `api/`.

Two `depcruise` rules hold the arrows down — `api/` may not import `lib/`, and `core/` may not
import `api/`. `core/` importing `lib/` is the binding, and is the point.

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
- In `apps/api`, a domain reads a capability from `core/` or official `@nestjs/*` modules, never a
  vendor wrapper in `lib/`.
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

Tests are **Docker-free and network-free**: Vitest 5 across all workspaces, including an in-process
PGlite + `NodeAdapter.inject()` smoke suite in `apps/api` (`src/app.smoke.spec.ts`) that runs real
Drizzle migrations and exercises auth, health probes, versioning, storage signed URLs, mail/i18n,
and OpenAPI docs without opening sockets or starting containers. Never leave a dev server running
after verifying something by hand, and bring Docker containers back down with `pnpm services:down`.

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
comment cannot enforce. Triple-slash `/// <reference>` lines are compiler directives, not comments —
leave them alone.

## Rules that are easy to get wrong

- **A route's Zod schema goes on the parameter**, not in a hand-rolled pipe:
  `@Body({ schema: createPostSchema })`. Nest 12 reads it for validation (the global pipe in
  `core/pipes`) and `@nestjs/swagger` reads the same metadata to document the body, so one
  declaration covers both. `standardSchema:` on `@ApiOkResponse` does the same for responses.
- **Zod 4 only.** Top-level `z.email()`, `z.uuid()`, `z.url()`, `z.iso.datetime()` — not
  `z.string().email()`. `{ error: '…' }`, not `{ message: '…' }`. `z.enum([...])`, not
  `z.nativeEnum`.
- **Use official NestJS modules where Nest ships the port.** Database (`@nestjs/drizzle`), cache
  (`@nestjs/cache-manager`), mail (`@nestjs/mail`), object storage (`@nestjs/storage`), i18n
  (`@nestjs/i18n`), health probes (`@nestjs/terminus`), and rate limiting (`@nestjs/throttler`) are
  wired in `AppModule` / `core/*` with zero-credential defaults for local development.
- **Environment access goes through the app's own `env.ts`** (`apps/api/src/config/env.ts`,
  `apps/web/src/lib/env.ts`). Both validate with Zod at import time so a bad variable stops the
  process at startup. Reaching for `process.env` or `import.meta.env` anywhere else breaks that
  guarantee. A new variable is added to the schema _and_ to the app's `.env.example` — a test in
  `apps/api` fails when the two drift.
- **In `apps/api`, a service reads a config slice, not `env`.** `config/configs/*.config.ts`
  register one narrow object each through `@nestjs/config`'s `registerAs`; the owning module imports
  `ConfigModule.forFeature(...)` and the constructor injects `ConfigType<typeof thatConfig>`. Only
  the slices themselves, `database/migrate.ts`, and `lib/observe` import `env` directly.
- **Cross-app contracts live in `@monostack-kit/schemas` and `@monostack-kit/contracts`**, not in an
  app. Consumers resolve their `dist/`, so rebuild after changing them (`pnpm dev` at the root
  watches them). The exception is the session user in `apps/web`, which is typed from the
  better-auth client's inference — better-auth owns that shape.
- **Generated files are never hand-edited**: `apps/web/src/routeTree.gen.ts` (committed, rewritten on
  every dev and build run) and anything under `src/.generated/`. Change the source and regenerate.
- **oxlint config files must be named `.oxlintrc.json`.** oxlint 1.x auto-discovers only that name
  and the lint scripts pass no `--config`. TypeScript workspaces run `oxlint --type-aware`; Astro
  keeps plain `oxlint` alongside `astro check`.
- **pnpm shadows `clean`**: use `pnpm --filter <app> run clean`. The root `pnpm clean` is fine.

## Keep it simple

The standing instruction for the whole repo. Every file added is either used now or the obvious,
documented seam for the next step: no speculative abstractions, no layers with one implementation, no
dependency that saves five lines. When torn between two options, take the smaller one and write one
sentence in the relevant README about the bigger one being the upgrade path. New dependencies:
prefer none, then the smallest well-maintained one, and check its peer ranges tolerate this stack
(Nest 12, Vite 8, Astro 7, TypeScript 6).

## Commits

Short conventional one-line subjects, imperative, with an optional scope:
`feat(api): add the drizzle client module`, `docs: document the tooling`, `chore: ignore dist`. No
body unless it genuinely carries something, **no trailers of any kind** — no `Co-Authored-By`, no
generated-with footer. Split unrelated changes into separate small commits rather than one blob.
