---
title: 'Getting started'
description: 'Create a project, choose its apps, and run everything locally.'
section: 'Start'
order: 2
---

## Requirements

- **Node 26.** The version is pinned in `.nvmrc` and enforced by `engines`.
- **pnpm 12.** Corepack or a global install both work.
- **Docker**, if you keep the API. It runs Postgres, Redis and RustFS, an S3-compatible store;
  nothing else needs it, and the tests need none of them.
- **Rust**, only to build the desktop app from `apps/web`.

## Create a project

The scaffolder is not on npm yet, so run it from a clone of the template:

```sh
git clone https://github.com/HadiHz88/stack88.git
cd stack88
pnpm install
pnpm --filter @stack88/create build
node tooling/create/bin/create.js ../my-app --template .
```

It asks which apps to keep, the project's npm scope and a few more questions. It then copies the
template to `../my-app`, removes the apps you left out, renames every `@stack88` package to your
scope, and offers to write `.env` files, install dependencies and make the first commit.

Every question has a flag, so the same project can be created without prompts:

```sh
node tooling/create/bin/create.js ../my-app --template . \
  --apps api,web --no-desktop -y --env --install --git
```

The template has a worked example, posts filed under categories, that shows a finished feature in
this structure. New projects start without it; add `--example` to keep it, and read along with
[Anatomy of a feature](/docs/feature-anatomy/).

`--dry-run` shows what would be created and leaves the disk untouched. `--help` lists every flag.

[Creating a project](/docs/create-project/) goes through every question with example output.

If you created the repository with GitHub's **Use this template** button, run the scaffolder inside
your clone instead, with `--here`:

```sh
pnpm install
pnpm --filter @stack88/create build
node tooling/create/bin/create.js --here
```

## Run it

With the API kept, start its services and apply the migrations once:

```sh
pnpm services:up
pnpm --filter @my-app/api db:migrate
```

`services:up` returns once Postgres, Redis and RustFS answer and the bucket exists. Then start every
app:

```sh
pnpm dev
```

| App      | Address                                                |
| -------- | ------------------------------------------------------ |
| API      | `http://localhost:3000`, with its reference at `/docs` |
| Web      | `http://localhost:5174`                                |
| Showcase | `http://localhost:4321`                                |

`pnpm dev` starts every workspace with a `dev` script, and watches the shared packages so a change
to a schema reaches the apps at once. To run one app and the packages it uses:

```sh
pnpm exec turbo run dev --filter='@my-app/web...'
```

`pnpm services:down` stops the services and keeps the data. `pnpm services:reset` drops the
database and the bucket as well, the quickest way back to a clean migration run.

## Next steps

- Read [Project layout](/docs/project-layout/) before adding code, so each file lands where the
  checks expect it.
- Add your first endpoint with `pnpm kit generate api-domain`, described in
  [Code generators](/docs/generators/).
- Run `pnpm check` before every commit. [The quality gate](/docs/quality-gate/) explains each step.
- When you are ready to ship, [Deploying](/docs/deploying/) goes from the Docker images to a running
  product.
