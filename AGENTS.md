# AGENTS.md

The working guide for this repo, and the part that is not obvious from the code. `README.md` covers
setup, template usage, and tooling; each app and package README covers its own conventions — read
the one you are about to touch.

The skills in `.agents/skills/` come in two kinds. `add-api-domain`, `add-feature`, `add-i18n-keys`,
`add-package`, `db-migration` and `git-workflow` are written for this repo. The rest are vendored
from upstream (`skills-lock.json` names the source) and teach each library in general; where one
disagrees with this guide (a deprecated TanStack Query call, a Nest pattern this repo replaced), this
guide wins.

## Repository map

```text
apps/api        NestJS 12.6 (@nestjs/platform-node), ESM, SWC, Drizzle 1.0 RC, better-auth
apps/web        React 19 + Vite 8 (React Compiler), TanStack Router + Query, Zustand, @stack88/ui & i18n
                (alias `$/*`);
                Tauri 2 desktop shell in src-tauri/ (bearer-token auth, see its README)
apps/showcase   Astro 7, en/fr/ar: astro-localized-routes and Paraglide JS (ar right to left), alias `$/*`
apps/mobile     Expo 57 + React Native, @better-auth/expo, contracts & @stack88/i18n, alias `@/*`
apps/docs       this template's own site, built like the showcase; removed from the projects it creates; alias `~/*`
infra           Pulumi program, no resources
packages        schemas (Zod 4), contracts (REST descriptors + shared HTTP client), i18n (JSON
                catalogs + helpers), ui (Base UI + Tailwind v4 primitives), table (TanStack Table
                behaviour over ui), utils, ts-config, oxlint-config, tailwind-config
tooling/cli     the `kit` command (Ink + Node): generators whose output passes `pnpm check`
tooling/create  `@stack88/create`, the npm scaffolder; removed from the projects it creates
```

## Where code goes

**`apps/api/src`** — `api/<domain>/` one folder per domain, split by responsibility with the role in
the file name (`*.controller.ts`, `*.service.ts`, `*.health-indicator.ts`, …). A domain starts flat;
once a second use case brings its own controller, each use case gets a folder (`users/images/`,
`users/admin/`) beside the files they share, still under one Nest module per domain; `core/` framework
concerns and Nest module bindings with no domain knowledge (`auth/`, `cache/`, `http/`, `i18n/`,
`locks/`, `mail/`, `outbox/`, `storage/`, `filters/`, `pipes/`); `lib/<vendor>/` third-party
integrations, one folder per SDK (`better-auth/`, `observe/`, `swagger/`); `database/`
`DatabaseModule`, the Drizzle factory, relations, schema (`schema/columns.ts`, `schema/users.ts`,
`schema/auth.ts`, `schema/index.ts`), and standalone migrator; `config/` the validated environment
and injectable config slices. Every table lives under `database/schema/<table>.ts` (re-exported
explicitly from `database/schema/index.ts`) so `database/` stays acyclic and never imports `api/`.

**`apps/web/src`** — `routes/` is URL structure only and composes features, never implements them;
`features/<domain>/{api,components,hooks,model,utils,queries,store}` is where product code goes, one
concern per folder; `shared/` is for genuinely cross-feature UI and utilities; `lib/` for app-wide
infrastructure (env, API client, i18n, query client).

**`apps/mobile/src`** — feature slices: `lib/`, `shared/` and
`features/<domain>/{api,components,hooks,model,screens,utils}`, with `@/*` resolving to `./src/*`.

**`apps/showcase/src`** — `i18n/` locale constants, types, route & message utilities;
`features/<domain>/` `*.schema.ts`, `*.data.ts`, `*.types.ts`, and `components/`; `content/` and
`content.config.ts` the collections; `lib/` cross-feature helpers; `layouts/` html shells;
`components/` cross-feature page shells; `pages/` one thin file per route, which
`astro-localized-routes` serves in every locale. `apps/docs/src` follows the same layout.

**`tooling/cli/src`** — `generators/<name>/` one folder per generator (`templates/*.template.ts`
return source text, `*.files.ts` maps them to paths, `*.generator.ts` plans the change); `files/`
the file plan, Prettier formatting and TypeScript-compiler edits to existing files; `ui/` Ink
components; `commands/` one file per command. When a convention in this guide changes, change the
matching template in the same commit — `pnpm test:gate` fails until they agree.

**`tooling/create/src`** — `transforms/` one file per step of the scaffold (template-only files,
posts example, dropped apps, desktop shell, rename), each naming the exact files and snippets it
edits; `setup/` the optional `.env`, install and git steps; `template/` fetching. When a root config
gains a line that names an app, teach `transforms/apps.transform.ts` to remove it;
`scaffold.transform.spec.ts` runs the transforms on this checkout and fails when a snippet they cut
is gone. The posts example (posts and categories, in `apps/api` and `apps/web`) is left out of new
projects unless `--example` keeps it: list every file and shared line it adds in
`transforms/example.constants.ts`, and keep its migration the newest. Text in this guide, the root
README or a shipped skill about `apps/docs` or `tooling/create` needs a cut in
`transforms/template-only.constants.ts`, and text about one app a cut in `transforms/dropped-*.constants.ts`,
or the same spec fails.

## File roles, naming & separation (`*.<role>.ts`)

Keep every file small, focused, and single-responsibility. Do not mix constants, types, options,
helpers, and classes into one file — extract them into sibling role-suffixed files:

- **`*.constants.ts`** — `UPPER_SNAKE_CASE` immutable constants only (`as const`). Leaf modules: may
  import only other `*.constants.ts`, `*.types.ts`, or leaf packages (`@stack88/schemas`,
  `@stack88/i18n`).
- **`*.types.ts`** — `type` aliases and `declare module` augmentations only. Zero runtime imports
  (`import type` only). Prefer `type` over `interface` globally (`consistent-type-definitions`).
- **`*.schema.ts`** — Zod 4 schemas only; numeric bounds come from `*.constants.ts`.
- **`*.contract.ts`** — `defineEndpoint` REST descriptors only.
- **`*.options.ts`** — Nest `forRootAsync`/`registerAsync` option builders and SDK/client option
  bags.
- **`*.utils.ts`** — pure, stateless helper functions (or dedicated static helper classes).
- **`*.mapper.ts`** — pure `to<Target>()` functions that turn a record into the response a contract
  returns, parsed by the shared schema. Mapping never lives in a service or controller method.
- **`*.error.ts`** — custom `Error` class (one class per file).
- **`*.factory.ts`** — `create*()` factories only (never eager side-effect modules or imperative
  bootstraps — those use `*.setup.ts`).
- **`*.config.ts`** — pure NestJS `registerAs` config slices exporting `export type FooConfig =
ConfigType<typeof fooConfig>`.
- **`*.styles.ts`** — `tailwind-variants` (`tv`) recipes in `packages/ui`, `StyleSheet.create(...)`
  definitions in React Native, or inline style objects in React Email, referencing theme tokens.
- **Framework/UI files** — `*.module.ts`, `*.controller.ts`, `*.service.ts`, `*.guard.ts`,
  `*.pipe.ts`, `*.filter.ts`, `*.interceptor.ts`, `*.health-indicator.ts`, `*.probe.ts`,
  `*.job.ts` (a class of `@Cron()` methods), `*.api.ts`, `*.queries.ts`, `use*.ts` (one hook per
  file), `PascalCase.tsx` / `PascalCase.astro` (one component per file).
- **Tests** — colocated `*.spec.ts` / `*.spec.tsx` beside the module under test across every
  workspace.

**Export & barrel hygiene**:

- No wildcard re-exports (`export * from '...'`) anywhere — always write explicit named exports with
  inline `type` modifiers.
- No barrel `index.ts` files inside apps (`oxc/no-barrel-file`), except package public entrypoints
  (`packages/*/src/index.ts`, `packages/contracts/src/client.ts`, the generated
  `packages/ui/src/icons.ts`) and the API's `database/schema/index.ts`.
- Named exports everywhere (`import/no-default-export`), except framework-mandated config files,
  Expo's `App.tsx` and React Email templates (`*.email.tsx`).

## Boundaries (enforced by `pnpm depcruise` and `pnpm lint`)

- Packages never import apps or `infra`. Apps never import each other or `infra`.
- `tooling/` never imports apps, packages, or `infra`, and nothing imports `tooling/`: generators
  read and write workspace files on disk.
- Shared package DAG: `schemas`, `i18n`, `utils` are pure leaves; `contracts` may depend only on
  `schemas`; `table` may depend only on `ui`. `ui` is presentational and prop-driven: state, URL
  sync and data wiring go in a behaviour package such as `table`, never in `ui`.
- Nothing app-specific goes in a package. Promote code out of an app only when a second app needs
  it, as with `@stack88/contracts/client`.
- Apps take icons from `@stack88/ui/icons` (Phosphor), never from `@phosphor-icons/react` or
  `lucide-react` directly. UI colours come from role tokens (`bg-surface`, `text-accent`); palette
  steps (`bg-primary-600`) are for charts and illustrations only, since they do not switch with
  the theme — see `packages/tailwind-config/README.md`.
- Text styles are written once, in `packages/tailwind-config/typography.css`. Use `<Text variant>` from
  `@stack88/ui` in React and the matching `type-<role>` class in Astro, never raw `text-sm`,
  `font-semibold`, `leading-*` or `tracking-*` (`arch/no-raw-typography`).
- In `apps/api`:
  - `api/` domains read capabilities from `core/` or official `@nestjs/*` modules, never `lib/` or
    vendor auth SDKs (`@thallesp/nestjs-better-auth`, `better-auth`).
  - `api/users` owns the user record (profile, role, ban) and writes it with Drizzle, then tells
    auth through `core/auth`'s `AuthSessionsService`; it never calls the auth library. For anything
    else a better-auth plugin offers, such as organizations, use the plugin rather than writing it.
  - `api/<domainA>/` does not import sibling `api/<domainB>/`, and `*.controller.ts` never imports
    `database/` or `drizzle-orm`.
  - `core/` never imports `api/`. `lib/` never imports `core/`, `api/`, or sibling `lib/<vendor>/`.
  - `database/` and `config/` are pure leaves (never import `api/`, `core/`, `lib/`).
  - `core/auth` uses `core/cache` (`CacheKvService`), never `@keyv/redis` or `storage.config.ts`.
- In every app except `apps/api`:
  - `lib/` never imports `shared/`, `features/`, or `routes/`. `shared/` never imports `features/`
    or `routes/`. `features/` never imports `routes/`.
  - No cross-feature imports; promote shared primitives into `shared/` or `lib/`.
  - `model/` and `utils/` never import `components/`, `screens/`, `hooks/`, `queries/`, or `api/`.
  - No parent relative imports (`../`) in apps (`import/no-relative-parent-imports`): use the
    app's alias, listed in the map above, for every cross-folder import; keep `./` relative imports
    strictly for siblings in the same folder. Keep aliases in sync across each app's `tsconfig.json`,
    bundler/Vitest config, and root `tsconfig.depcruise.json`.

## Commands and the quality bar

`pnpm check` must pass before anything is committed: `format:check`, `lint`, `build`, `typecheck`,
`test`, `knip`, `depcruise`. CI runs the same seven steps as parallel jobs. While iterating, filter
to one workspace (`pnpm --filter @stack88/<app> typecheck`), then run the whole gate once at
the end. `pnpm test:gate` (its own CI job) checks that `kit` generators still produce code that
passes; run it after touching `tooling/cli` or a convention a template follows.

Start a new API domain with `pnpm kit generate api-domain <plural-name> [--table | --owned]` rather
than by hand; it writes the schemas, contract, Nest module and specs and registers them. `--owned` is
for records that belong to the signed-in user.

Its pages in `apps/web` start the same way, with `pnpm kit generate web-feature <plural-name>` after
an `--owned` domain: a list, a form and a page per record, with their copy and tests. Run it before
replacing the generated `name` field.

Postgres, Redis and RustFS (S3-compatible storage) come from `compose.yaml` at the root:
`pnpm services:up` starts them, waits until they answer and creates the bucket with its CORS rules
(`docker/storage-cors.json`); `pnpm services:down` stops them. Storage is S3 in every environment.
Nothing else in the repo needs Docker, apart from the integration and browser tiers below.

`pnpm test`, and so `pnpm check`, is **Docker-free and network-free**: Vitest 5 across all
workspaces (and Node's built-in test runner for `packages/oxlint-config` plugin tests).

`apps/api` splits its tests the way NestJS does, as three Vitest projects:

- **`unit`** — `*.spec.ts` beside the provider, built with `Test.createTestingModule` and its
  dependencies replaced through `{ provide, useValue }`, never `new` and casts.
- **`e2e`** — `*.e2e.spec.ts` beside the domain or core module they cover, each booting the whole
  `AppModule` with `createInMemoryTestApp()` (`src/test/`): PGlite with every real migration, the
  memory cache and `InMemoryDisk`, requests through `NodeAdapter.inject()`, no socket or container.
  Each file signs up the users it needs; no test relies on one an earlier test ran.
- **`integration`** — `*.integration.spec.ts`, run by `pnpm test:integration` (its own CI job, not
  `pnpm check`) against the services `pnpm services:up` starts, for what the fakes stand in for:
  Postgres migrations, sessions cached in Redis, presigned uploads to RustFS and its bucket CORS
  rules. Run it after touching storage, the cache, auth or migrations; add a case here only for what
  PGlite or the in-memory disk cannot check.

`apps/web` has one more tier, **`browser`** — `*.browser.spec.ts`, run by Playwright through
`pnpm test:browser` (its own CI job, not `pnpm check`) against both production images, which
`pnpm browser:up` builds and starts from `compose.browser.yaml` on ports and data of their own. Run it
after touching the session cookie, CORS, the Content-Security-Policy, `nginx.conf` or a Dockerfile.
It holds one journey on purpose: add a step only for what needs a real browser and the real API
together, and test everything else in Vitest. `pnpm browser:down` stops the containers.

The test environment lives in `apps/api/vitest.config.ts` (`test.env`, overridden per project), so
specs never write `process.env`, and `config/env.ts` skips `.env` under `NODE_ENV=test`. Bring Docker
containers back down with `pnpm services:down`.

Never leave a dev server running after verifying something by hand.

## Style

Prettier owns formatting: 100 columns, single quotes, trailing commas, LF line endings (`.editorconfig`
aligned). Import groups are builtins, third-party, `@stack88/*`, then `$paraglide/*`, `$/*`,
`@/*` and `~/*`, then relative — the plugin does this, do not hand-sort. PascalCase components,
`useCamelCase` hooks, camelCase functions, `kebab-case.<role>.ts` modules.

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
  declaration covers both.
- **The rest of a route comes from its contract**: `@Endpoint(contract, { summary, response })`
  (`core/http`) sets the method, path, version, status and response schema, and checks the handler's
  return type. The class takes a bare `@Controller()`, which `arch/endpoint-owns-route` enforces. A
  route with no contract (a file stream) stays a plain Nest route with its full path.
- **Zod 4 only.** Top-level `z.email()`, `z.uuid()`, `z.url()`, `z.iso.datetime()` — not
  `z.string().email()`. `{ error: '…' }`, not `{ message: '…' }`. `z.enum([...])`, not
  `z.nativeEnum`.
- **Use official NestJS modules where Nest ships the port.** Database (`@nestjs/drizzle`), cache
  (`@nestjs/cache-manager`), mail (`@nestjs/mail`), object storage (`@nestjs/storage`), i18n
  (`@nestjs/i18n`), health probes (`@nestjs/terminus`), rate limiting (`@nestjs/throttler`), cron
  jobs (`@nestjs/schedule`), the outbox (`@nestjs/outbox`) and locks (`@nestjs/locks`) are wired in
  `AppModule` / `core/*` with zero-credential defaults for local development.
- **Emails go through `MailService`, never `Mailer`.** It saves each one to the outbox, encrypted, so
  a crash or a provider outage does not lose it.
- **Environment access goes through the app's own `env.ts`** (`src/config/env.ts` in the API,
  `src/lib/env.ts` in the client apps). All validate with Zod at import time so a bad variable stops
  the process at startup. `node/no-process-env` and `arch/no-import-meta-env` block reading
  `process.env` or `import.meta.env` anywhere else. A new variable is added to the schema _and_ to
  the app's `.env.example` — a test in `apps/api` fails when the two drift.
- **In `apps/api`, a service reads a config slice, not `env`.** `config/configs/*.config.ts`
  register one narrow object each through `@nestjs/config`'s `registerAs`; the owning module imports
  `ConfigModule.forFeature(...)` and the constructor injects the exported `FooConfig` type. Only
  `config/`, `lib/observe/`, and `main.ts` may import `config/env.ts` directly (`database/migrate.ts`
  and `database/make-admin.ts` read only `process.env.DATABASE_URL`, so both run without app
  secrets).
- **Cross-app contracts live in `@stack88/schemas` and `@stack88/contracts`**, not in an
  app. Consumers resolve their `dist/`, so rebuild after changing them (`pnpm dev` at the root
  watches them). The exception is the session user in the client apps, which is typed from the
  better-auth client's inference — better-auth owns that shape.
- **Generated files are never hand-edited**: change the source and regenerate. They are
  `apps/web/src/routeTree.gen.ts` (committed, rewritten on every dev and build run),
  `apps/api/drizzle/`, `apps/api/src/database/schema/.auth.generated.ts`,
  `packages/ui/src/icons.ts` (`pnpm --filter @stack88/ui generate:icons`), and anything under
  `src/.generated/`.
- **oxlint config files must be named `.oxlintrc.json`.** oxlint 1.x auto-discovers only that name
  and the lint scripts pass no `--config`. TypeScript workspaces run `oxlint --type-aware`; Astro
  uses the `astro.json` preset (`typeAware: false`) alongside `astro check`. Warnings fail lint
  (`denyWarnings: true`).
- **React Compiler & MVVM in `apps/web`**: keep components thin Views with no prop drilling — put
  `useForm`, `zodResolver`, queries, mutations, and `useSession()` in per-use-case ViewModel hooks
  (`features/<domain>/hooks/use*.ts`). Never call `getLocale()` during render (React Compiler will
  memoize it); use `useLocale()` (`shared/hooks/useLocale.ts`) in components and keep `getLocale()`
  for non-React callers. Clear a form that stays on screen with
  `form.reset(undefined, { keepFieldsRef: true })`: after a plain `reset()` the compiler never
  registers the inputs again, and the next submit reads them as empty.
- **The web app runs right to left in Arabic.** Style with logical utilities (`ps-*`, `ms-*`,
  `start-*`, `text-start`, `border-s`, `rounded-s`), never `pl-*`/`ml-*`/`left-*`/`text-left`, and
  flip arrows that mean back or next with `rtl:-scale-x-100`. Copy with a `count` needs all six
  Arabic plural forms (see `packages/i18n/README.md`).
- **Two TypeScript lines.** Workspaces run TypeScript `~7.1.2`, except those whose tools do not
  take 7 yet and stay on `~6.0.3`.
  The Nest CLI and its schematics pin 6 (`apps/api`).
  `@astrojs/check` caps its peer below 7 (the Astro apps).
  Pulumi caps its peer below 7 (`infra`).
  TypeScript 7 has no in-process compiler API: `import ts from 'typescript'` gives only the version,
  and code that reads syntax trees goes through `typescript/sync` and `typescript/ast`, as `kit` does in
  `tooling/cli/src/files/source-edit.utils.ts`. A workspace keeps the line it is on; check a new
  tool's `typescript` peer range before adding it to a 7.x workspace.
- **TanStack Query 5.108+**: use `queryClient.query(options)` (or `prefetchQueryQuietly` in route
  loaders), never deprecated `ensureQueryData`, `fetchQuery`, or `prefetchQuery`.
- **pnpm shadows `clean`**: use `pnpm --filter <app> run clean`. The root `pnpm clean` is fine.

## Keep it simple

The standing instruction for the whole repo. Every file added is either used now or the obvious,
documented seam for the next step: no speculative abstractions, no layers with one implementation, no
dependency that saves five lines. When torn between two options, take the smaller one and write one
sentence in the relevant README about the bigger one being the upgrade path. New dependencies:
prefer none, then the smallest well-maintained one, and check its peer ranges tolerate this stack
(Nest 12, Vite 8, Astro 7, and the workspace's TypeScript line, see "Two TypeScript lines" above).

## Commits

Short conventional one-line subjects, imperative, with an optional scope:
`feat(api): add the drizzle client module`, `docs: document the tooling`, `chore: ignore dist`. No
body unless it genuinely carries something, **no trailers of any kind** — no `Co-Authored-By`, no
generated-with footer. Split unrelated changes into separate small commits rather than one blob.
