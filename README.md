# stack88

<!-- template-only -->

[![CI](https://github.com/HadiHz88/stack88/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/HadiHz88/stack88/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Full-stack TypeScript: four apps, one set of rules.** A NestJS API, a React web app with a Tauri
desktop shell, an experimental Expo mobile app and an Astro site share Zod contracts, auth, i18n and
UI, while lint rules, dependency boundaries and code generators keep them consistent as the codebase
grows, whoever (or whatever) writes the code.

Start from GitHub's **Use this template** button:
[Using this template](#using-this-template) walks through it. [`ROADMAP.md`](ROADMAP.md) lists
what is planned next, and [`examples/`](examples/README.md) holds small apps made with it.

<!-- /template-only -->

A TypeScript monorepo template: several independently deployable applications on one pnpm workspace,
sharing Zod contracts, REST endpoint descriptors, i18n catalogs, and tool presets through
`packages/*`. There is no product in here yet. Each app is the smallest working version of its stack
— routing, auth, database, cache, mail, storage, i18n — wired to the same conventions, quality bar,
and CI so a feature can start in any of them without first deciding on infrastructure.

## Workspace layout

```text
apps/
  api/        NestJS 12.6 (@nestjs/platform-node), SWC, Drizzle 1.0 RC, better-auth — port 3000
  web/        React 19 + Vite 8 SPA (React Compiler), TanStack Router/Query, Zustand, @stack88/ui — port 5174
              Tauri 2 desktop shell in src-tauri/
  mobile/     experimental: Expo 57 + React Native, @better-auth/expo, shared contracts and i18n
  showcase/   Astro 7 static site, `en`/`fr`/`ar` through Paraglide JS — port 4321
  docs/       this template's own site, built like the showcase; not in created projects — port 4322
infra/        Pulumi program; declares no resources yet
packages/
  schemas/          Zod 4 contracts shared by apps; built to `dist/`
  contracts/        Typed REST endpoint descriptors pairing paths, methods, and Zod schemas
  i18n/             Shared JSON translation catalogs (`en`, `fr`, `ar`) and typed helpers for product apps
  ui/               Base UI + Tailwind v4 web primitives (`@stack88/ui`); built to `dist/`
  table/            TanStack Table behaviour over ui: URL state, server pagination; built to `dist/`
  utils/            reserved boundary for framework-independent helpers
  ts-config/        TypeScript presets: base, node, web, react-native
  oxlint-config/    oxlint presets: base, node, web, react-native
  tailwind-config/  Tailwind v4 `@theme` tokens shared by web and showcase
tooling/
  cli/              the `kit` command (Ink): generators that follow this repo's rules (`pnpm kit`)
  create/           `@stack88/create` (npm): scaffolds a new project from a tagged release
```

Every app and package has its own README covering its layout and conventions. `AGENTS.md` at the root
is the working guide for contributors and coding agents.

## Prerequisites

- **Node 26** — pinned in `.nvmrc`, enforced by `engines` (`>=26.0.0 <27.0.0`).
- **pnpm 12** — the version in `packageManager`; Corepack or a global install both work.
- **Docker**, for the backing services `apps/api` needs — Postgres, Redis and RustFS (S3-compatible
  storage). `compose.yaml` at the root defines them; `pnpm services:up` starts them, waits until they
  answer and creates the bucket. They listen on `127.0.0.1` only, not on your network. Nothing else
  in the repo needs Docker, and the test suite needs none of the services.
- **Rust (`rustup`)** only for the Tauri desktop build of `apps/web`; nothing else needs it.
- **PostgreSQL 16+ and Redis 7+** only if you would rather run them yourself. Homebrew or any local
  server is fine — the API talks to `localhost:5432` and `localhost:6379` either way.

## Using this template

Create your repository with GitHub's
[**Use this template**](https://github.com/HadiHz88/stack88/generate) button, clone it, and run the
scaffolder inside:

```sh
pnpm install
pnpm --filter @stack88/create build
node tooling/create/bin/create.js --here
```

It asks which apps to keep, the name and the scope, then renames everything, removes what you
dropped, and offers to write `.env` files and install. The result is left uncommitted for you to
review.

There is also an npm command, `pnpm create @stack88`, which needs no copy of the template first.
[Getting started](https://stack88.hadihz.me/docs/getting-started/) compares the two.

The posts example (posts and categories, in the API and the web app), a finished feature that shows
the conventions at work, stays out unless you say yes to it or pass `--example`.

Every question has a flag (`--help` lists them); `--dry-run` shows the result without writing
anything.

## Getting started

Install with `pnpm install` and copy each app's `.env.example` to `.env`, setting
`BETTER_AUTH_SECRET` in the API's (skip what the scaffolder already did). Then start the services,
migrate, and boot:

```sh
pnpm services:up                         # Postgres, Redis and RustFS, ready when it returns
pnpm --filter @stack88/api db:migrate
pnpm dev
```

`pnpm services:down` stops them and keeps the data; `pnpm services:reset` throws the database away
along with the containers, which is the fastest way back to a clean migration run.

That gives you the API on `http://localhost:3000` (Scalar reference at `/docs`), the web app on
`http://localhost:5174`, and the showcase on `http://localhost:4321`. `pnpm dev` builds the packages
once, so every app finds their `dist/`, then starts _every_ workspace with a `dev` script; filter down
when you only want part of it. The mobile app's Expo server takes port 8081. If the web or
mobile port is in use, that app exits and `pnpm dev` stops them all.

## Removing an app you don't need

The scaffolder does this for you when you leave an app out. To drop one later, delete the app's
directory under `apps/` (or `infra/`), run `pnpm install` to refresh the lockfile,
and clean up any cross-repo references for the app you dropped:

- **`apps/web` or `apps/showcase`:** remove its path from `tsconfig.depcruise.json` (`paths["$/*"]`),
  its `tailwindStylesheet` override in `.prettierrc.json`, and its entry in `knip.json` (showcase)
  or `.github/workflows/ci.yml` (`VITE_API_URL` if dropping `web`).
- **`apps/mobile`:** delete the folder, remove its entry from `knip.json`, and run
  `pnpm install`.
- **`infra`:** delete `infra/`, remove `- infra` from `pnpm-workspace.yaml`, and remove
  `@pulumi/pulumi` from `knip.json`.
- Always finish with `pnpm check` to confirm `knip` and `depcruise` are clean.

## Commands

Run these from the repo root.

| Command                             | What it does                                                                       |
| ----------------------------------- | ---------------------------------------------------------------------------------- |
| `pnpm dev`                          | every app in watch mode, and the `schemas`, `contracts`, `i18n`, `ui` and `table`  |
| `pnpm services:up`                  | Postgres, Redis and RustFS in Docker, returning once healthy and the bucket exists |
| `pnpm services:down`                | stops them, keeping the database volume                                            |
| `pnpm services:reset`               | stops them and drops the database volume                                           |
| `pnpm services:logs`                | follows the Postgres, Redis and RustFS logs                                        |
| `pnpm build`                        | builds in dependency order, packages before apps                                   |
| `pnpm lint`                         | oxlint in each workspace (`--type-aware` on TypeScript workspaces)                 |
| `pnpm typecheck`                    | `tsc --noEmit`; `astro check` in `apps/showcase` and `apps/docs`                   |
| `pnpm test`                         | Vitest 5, unit and in-process e2e tests — no database, no network                  |
| `pnpm test:integration`             | the API against the services `pnpm services:up` starts (Postgres, Redis, RustFS)   |
| `pnpm browser:up`                   | builds the web and API images and starts them with services of their own           |
| `pnpm test:browser`                 | the web app in Chromium against the images `pnpm browser:up` starts                |
| `pnpm browser:down`                 | stops them; they keep no data                                                      |
| `pnpm format` / `pnpm format:check` | Prettier over the whole workspace                                                  |
| `pnpm knip`                         | unused files, exports and dependencies                                             |
| `pnpm depcruise`                    | the dependency rules in `.dependency-cruiser.js`                                   |
| `pnpm kit`                          | code generators, e.g. `pnpm kit generate api-domain blog-posts`                    |
| `pnpm test:gate`                    | generates into a temp copy of the repo and runs the gate on the result             |
| `pnpm clean`                        | removes build output                                                               |
| `pnpm check`                        | `format:check`, `lint`, `build`, `typecheck`, `test`, `knip`, `depcruise`          |

`pnpm check` is the gate: it is what CI runs, and it must pass before anything is committed.

A pre-commit hook (husky and lint-staged: `.husky/pre-commit` and the `lint-staged` key of
`package.json`) runs Prettier and oxlint, without the type-aware rules `pnpm lint` adds, on the
staged files only, so most of what CI would reject fails in seconds instead; skip it once with
`git commit --no-verify`, or turn it off with `HUSKY=0`.

`pnpm build` — and therefore `pnpm check` — needs `VITE_API_URL`: the `apps/web/.env` from setup,
or an environment variable as CI sets.

Run one app with its workspace dependencies watched via Turborepo:

```sh
pnpm exec turbo run dev --filter='@stack88/web...'
```

Note: pnpm has a built-in `clean` command that shadows workspace scripts under `--filter`, so an
app's `clean` script needs an explicit `run`:

```sh
pnpm --filter @stack88/showcase run clean   # `pnpm clean` at the root is fine
```

## Where things live

The working apps and packages document their own conventions:

- [`apps/api/README.md`](apps/api/README.md) — NestJS 12.6 on `@nestjs/platform-node`, official
  modules (`@nestjs/drizzle`, `@nestjs/cache-manager`, `@nestjs/mail`, `@nestjs/storage`,
  `@nestjs/i18n`, `@nestjs/terminus`, `@nestjs/throttler`, `@nestjs/schedule`, `@nestjs/outbox`,
  `@nestjs/locks`), better-auth, Scalar `/docs`, and Docker.
- [`apps/web/README.md`](apps/web/README.md) — file-based routing, `features/<domain>`, MVVM
  ViewModel hooks, `$/*`, auth/settings/admin flows, `@stack88/ui`, `@stack88/i18n`,
  contract-typed `callEndpoint`, the Tauri desktop app, and Docker.
- [`apps/mobile/README.md`](apps/mobile/README.md) — experimental: Expo 57 +
  `@better-auth/expo` (`SecureStore`), shared contracts, `@stack88/i18n`, and auth/profile screens.
- [`apps/showcase/README.md`](apps/showcase/README.md) — Paraglide i18n, translated routes,
  and localized content collections.
- [`packages/contracts/README.md`](packages/contracts/README.md) — REST endpoint descriptors over
  `@stack88/schemas`.
- [`packages/i18n/README.md`](packages/i18n/README.md) — shared JSON translation catalogs.
- [`packages/ui/README.md`](packages/ui/README.md) — Base UI + Tailwind v4 web primitives.
- [`packages/table/README.md`](packages/table/README.md) — TanStack Table with URL-backed,
  server-side pagination, sorting and search.
- [`tooling/cli/README.md`](tooling/cli/README.md) — the `kit` generators, their templates, and the
  gate test that keeps their output passing `pnpm check`.
- [`tooling/create/README.md`](tooling/create/README.md) — the scaffolder: what it removes for each
  dropped app, the rename, and the tests that keep it in step with the template.

## Continuous integration

`.github/workflows/ci.yml` runs the seven steps of `pnpm check` as parallel matrix jobs on every
push to `main`, `master` or `dev` and every pull request, on the Node version pinned in `.nvmrc`.
Each job installs from the cached pnpm store; the `depcruise` job builds `packages/*` first because
consumers resolve workspace packages through `dist/`. These jobs start no database or other service,
which is why `pnpm test` uses in-memory stand-ins for them. An eighth job, `test:gate`, generates
code with `kit` into a temp copy of the repo and runs the gate on it; it stays out of `pnpm check`
because it takes about a minute. A ninth, `test:integration`, runs `pnpm services:up`, applies the
migrations with the production migrator (`db:migrate:prod`) and runs `pnpm test:integration`, the
second test tier: `apps/api` against real Postgres, Redis and RustFS, for what PGlite and an
in-memory disk cannot check, such as presigned upload signatures and the bucket's CORS rules. A
tenth, `docker:api`, builds the API's production image from `apps/api/Dockerfile` without pushing
it, so the image deploys run cannot break unnoticed. An eleventh, `test:browser`, builds and starts
both production images with `pnpm browser:up` and runs `pnpm test:browser`: one journey in Chromium
(sign up, refresh, upload a photo), which fails when the session cookie, CORS or the
Content-Security-Policy keeps the web app from working with the API. Every job stops after ten minutes. A pull
request whose head is `master` (a back-merge) skips these jobs, since the push run on the same commit
already reports them and GitHub counts the skipped ones as passed. A promotion from `dev` runs them:
a commit merged by a workflow's token, as Dependabot's auto-merges are, starts no push run.

`.github/workflows/pr-title.yml` checks that a pull request title is a conventional commit, since
the squash merge turns it into the commit on the target branch. `.github/dependabot.yml` opens
weekly pull requests for npm packages (minor and patch grouped, majors one by one, security fixes
grouped, three days after release) and for GitHub Actions. React, React DOM and React Native are
left out: the Expo SDK pins them, so they move with an SDK upgrade (`npx expo install --fix` in
`apps/mobile`). Releases are cut by release-please from those commits; see
[`tooling/create/README.md`](tooling/create/README.md#releasing).

## Intentional limitations

- **No native mobile builds.** EAS configuration is deferred until a product starts.
- **`infra/` declares no resources and has no stacks.** It typechecks as a Pulumi program.
- **`packages/utils` is an empty boundary**, waiting for the first framework-independent helper two
  apps genuinely share.
- **No external database required by `pnpm check`.** Tests run under Vitest 5; the `apps/api` e2e
  tests boot the app in process on PGlite through `NodeAdapter.inject()`, with zero Docker or network
  dependencies. Only `pnpm test:integration` and `pnpm test:browser` need
  containers.
- **Nest Observe reports nothing without credentials.** `apps/api` registers the SDK only when
  `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET` are both set.
