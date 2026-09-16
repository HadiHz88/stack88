# monostack-kit

A TypeScript monorepo foundation: several independently deployable applications on one pnpm
workspace, sharing contracts and tool presets through `packages/*`. There is no product in here yet.
Each app is the smallest working version of its stack — routing, auth, database, i18n — wired to the
same conventions, the same quality bar and the same CI, so a feature can start in any of them without
first deciding on infrastructure.

## Workspace layout

```text
apps/
  api/        NestJS 12, Drizzle, better-auth, PostgreSQL — port 3000
  web/        React 19 + Vite 8 SPA, TanStack Router and Query — port 5174
  admin/      React + Vite scaffold; renders nothing yet
  mobile/     Expo scaffold; renders nothing yet
  showcase/   Astro 7 static site, `en`/`fr` through Paraglide JS — port 4321
infra/        Pulumi program; declares no resources yet
packages/
  schemas/          Zod 4 contracts shared by apps; built to `dist/`
  ui/               reserved boundary for components two apps need
  utils/            reserved boundary for framework-independent helpers
  ts-config/        TypeScript presets: base, node, web, react-native
  oxlint-config/    oxlint presets: base, node, web, react-native
  tailwind-config/  Tailwind v4 `@theme` tokens shared by web and showcase
```

Every app and package has its own README covering its layout and conventions. `AGENTS.md` at the root
is the working guide for contributors and coding agents.

## Prerequisites

- **Node 24** — pinned in `.nvmrc`, enforced by `engines` (`>=24.0.0 <25.0.0`).
- **pnpm 11** — the version in `packageManager`; Corepack or a global install both work.
- **Docker**, for the backing services `apps/api` needs — Postgres and Redis. `compose.yaml` at the
  root defines both; `pnpm services:up` starts them and waits until they answer. Nothing else in the
  repo needs Docker, and the test suite needs neither service.
- **PostgreSQL 16+ and Redis 7+** only if you would rather run them yourself. Homebrew or any local
  server is fine — the API talks to `localhost:5432` and `localhost:6379` either way. The local
  database is `monostack_kit`, which the container creates on first start and a local server needs
  `createdb monostack_kit` for.

## Getting started

```sh
pnpm install
cp apps/api/.env.example apps/api/.env   # then set BETTER_AUTH_SECRET
cp apps/web/.env.example apps/web/.env
pnpm services:up                          # Postgres and Redis, ready when it returns
pnpm --filter @monostack-kit/api db:migrate
pnpm dev
```

`pnpm services:down` stops them and keeps the data; `pnpm services:reset` throws the database away
along with the containers, which is the fastest way back to a clean migration run.

That gives you the API on `http://localhost:3000`, the web app on `http://localhost:5174` and the
showcase on `http://localhost:4321`. `pnpm dev` starts _every_ workspace with a `dev` script, so it
also brings up the empty admin app on port 5173 and the Expo CLI; filter down when you only want part
of it. The showcase reads no environment at all, so it has no `.env.example`.

## Commands

Run these from the repo root.

| Command                             | What it does                                                              |
| ----------------------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`                          | every app in watch mode, plus the `@monostack-kit/schemas` type build     |
| `pnpm services:up`                  | Postgres and Redis in Docker, returning once both are healthy             |
| `pnpm services:down`                | stops them, keeping the database volume                                   |
| `pnpm services:reset`               | stops them and drops the database volume                                  |
| `pnpm services:logs`                | follows both containers' logs                                             |
| `pnpm build`                        | builds in dependency order, packages before apps                          |
| `pnpm lint`                         | oxlint in each workspace, using its own `.oxlintrc.json`                  |
| `pnpm typecheck`                    | `tsc --noEmit` (`astro check` in the showcase)                            |
| `pnpm test`                         | Vitest, unit tests only — no database, no network                         |
| `pnpm format` / `pnpm format:check` | Prettier over the whole workspace                                         |
| `pnpm knip`                         | unused files, exports and dependencies                                    |
| `pnpm depcruise`                    | the dependency rules in `.dependency-cruiser.js`                          |
| `pnpm clean`                        | removes build output                                                      |
| `pnpm check`                        | `format:check`, `lint`, `build`, `typecheck`, `test`, `knip`, `depcruise` |

`pnpm check` is the gate: it is what CI runs, and it must pass before anything is committed.

`pnpm build` — and therefore `pnpm check` — needs `VITE_API_URL`: the `apps/web/.env` from Getting
started, or an environment variable as CI sets. The web build refuses to inline an undefined API URL
rather than ship a bundle that throws on load.

Run one app on its own with a pnpm filter:

```sh
pnpm --filter @monostack-kit/api dev
pnpm --filter @monostack-kit/web dev
pnpm --filter @monostack-kit/showcase dev
```

A pnpm filter runs that app alone, so edits to a shared package are not picked up until it is
rebuilt. To watch an app together with the packages it consumes, use a turbo filter instead — the
trailing `...` includes dependencies:

```sh
pnpm exec turbo run dev --filter='@monostack-kit/web...'
```

One gotcha: pnpm 11 has a built-in `clean` command that shadows the script, so an app's `clean`
script needs an explicit `run`:

```sh
pnpm --filter @monostack-kit/showcase run clean   # `pnpm clean` at the root is fine
```

## Where things live

The three working apps document their own conventions; read the one you are touching rather than
guessing from this file.

- [`apps/api/README.md`](apps/api/README.md) — directory layout, the request pipeline (guard, pipe,
  filter), the two-layer config module, better-auth mounting, observability, the OpenAPI document,
  and the Drizzle migration workflow including local Postgres setup.
- [`apps/web/README.md`](apps/web/README.md) — file-based routing and layout routes, the
  `features/<domain>` split, the `$/*` alias, the auth flow and the API client.
- [`apps/showcase/README.md`](apps/showcase/README.md) — i18n rules, locale-prefixed routing, and
  content collections keyed by `<locale>/<slug>`.

`packages/schemas` holds the contracts both sides share. `userSchema` mirrors better-auth's user as
it crosses the wire: the API validates with it on the way out of `GET /users/me`, and the web app
parses the same schema on the way in — one contract serving a Nest backend and a Vite frontend.

## Tooling

**Prettier** formats everything, including this file: 100 columns, single quotes, trailing commas.
Three plugins are configured in `.prettierrc.json`.

- `@ianvs/prettier-plugin-sort-imports` groups imports as builtins, third-party,
  `@monostack-kit/*`, then `$paraglide/*` and `$/*`, then relative.
- `prettier-plugin-astro` parses `.astro` files, which Prettier cannot read on its own.
- `prettier-plugin-tailwindcss` sorts class lists and must stay last in the `plugins` array.
  Tailwind v4 reads custom `@theme` tokens from a stylesheet rather than a config file, so each
  Tailwind app points the plugin at its own CSS entry through an `overrides` entry — without that
  path the shared tokens are treated as unknown classes and sorted into the wrong position.

Generated files are excluded in `.prettierignore` (`apps/web/src/routeTree.gen.ts`, the showcase's
Paraglide output and inlang files). Prettier 3 also honors `.gitignore`, so build output needs no
second listing.

**oxlint** runs per workspace against a `.oxlintrc.json` that extends a preset from
`packages/oxlint-config`. The file name matters: oxlint 1.x only auto-discovers `.oxlintrc.json`, and
the lint scripts are a plain `oxlint .` / `oxlint src` with no `--config` flag. A config named
anything else is silently ignored and the run passes while checking nothing.

**knip** finds unused files, exports and dependencies. Presets that are referenced from config files
rather than imported (`@monostack-kit/oxlint-config`, `@monostack-kit/tailwind-config`,
`tailwindcss`) and the API's CLI-only entry points are declared in `knip.json`.

**dependency-cruiser** enforces the boundaries: no cycles, no unresolvable or undeclared imports,
packages never import apps, and no app imports another app. It resolves the `$/*` alias through
`tsconfig.depcruise.json`, whose single `paths` entry lists every app that declares the alias and
tries them in order — so a file with the same path in two apps would resolve to the first and trip a
cross-app rule, loudly. Astro virtual modules and `$paraglide/*` are exempt from the unresolvable
rule (TypeScript checks those), and generated output under `src/.generated` is excluded from the
cruise. Package `dist/` is deliberately included: it is what consumers actually resolve to.

**Turborepo** caches `build`, `lint`, `typecheck` and `test`. `build` declares `VITE_API_URL` as an
env input, so a web bundle is not served from cache after the API URL changes.

## Continuous integration

`.github/workflows/ci.yml` runs the seven steps of `pnpm check` as parallel matrix jobs on every
push to `master` and every pull request, on the Node version pinned in `.nvmrc` — one status check per
step, so a lint failure never hides a failing test. Each job installs from the cached pnpm store;
the `depcruise` job builds the packages first because it resolves `@monostack-kit/schemas` through
`dist`. The runners have no database and no network access beyond the install step, which is why the
test suites are unit-only everywhere.

## Intentional limitations

Each of these is a decision, not an oversight. The smaller option was taken on purpose; the app
READMEs name the upgrade path for the ones that have one.

- **`apps/admin` and `apps/mobile` are empty scaffolds.** They build, lint and typecheck, and they
  render nothing. Admin will follow `apps/web`'s conventions when it starts.
- **No native mobile builds.** Expo's development commands work; EAS configuration is deferred.
- **`infra/` declares no resources and has no stacks.** It typechecks as a Pulumi program and nothing
  more.
- **`packages/ui` and `packages/utils` are empty boundaries**, waiting for the first thing two apps
  genuinely share.
- **No e2e tests anywhere**, for the CI reason above. Unit tests cover pure helpers, pipes, filters
  and i18n/content helpers; framework wiring is verified by hand.
- **Nest Observe reports nothing without credentials.** `apps/api` registers the SDK only when
  `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` are both set, so a checkout runs with observability off
  rather than shipping batches nowhere.
