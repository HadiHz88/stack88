---
title: 'Getting started'
description: 'Create a project, choose its apps, and run everything locally.'
section: 'Start here'
order: 3
---

## Requirements

- **Node 26.** The version is pinned in `.nvmrc` and enforced by `engines`.
- **pnpm 12.** Corepack or a global install both work.
- **Docker**, if you keep the API. It runs Postgres, Redis and RustFS, an S3-compatible store;
  nothing else needs it, and the tests need none of them.
- **Rust**, only to build the desktop app from `apps/web`.

## Create a project

There are two ways to start, and both run the same scaffolder with the same questions.

:::npm-notice
**The npm command is not available yet.** The package is not on npm, so use the GitHub template for
now.
:::

::::start-routes

:::start-route{#template}

Open [Use this template](https://github.com/HadiHz88/stack88/generate) on GitHub and create your
repository. Then clone it and run the scaffolder inside, with your repository's address:

```sh
git clone https://github.com/you/my-app.git
cd my-app
pnpm install
pnpm --filter @stack88/create build
node tooling/create/bin/create.js --here
```

It turns the clone into your project in place and leaves the result uncommitted, so you can read the
diff before you commit and push. GitHub copies the `master` branch, which holds the
released code.

:::

:::start-route{#npm}

```sh
pnpm create @stack88 my-app
```

It downloads the release that matches the scaffolder's version, writes the project to `./my-app`,
and offers to make the first commit. Creating the repository on GitHub is up to you.

:::

::::

The scaffolder asks which apps and languages to keep, the project's npm scope and a few more questions. It then
removes the apps you left out, renames every `@stack88` package to your scope, and offers to write
`.env` files and install dependencies.

Every question has a flag, so either command can run without prompts. For example, add:

```text title="Flags"
--apps api,web --no-desktop -y --env --install
```

On a first project, `--small` gives you less to read: the API and the web app, with one way to sign in.
[A smaller start](/docs/create-project/#a-smaller-start) says what it leaves out.

The template has a worked example, posts filed under categories, that shows a finished feature in
this structure. New projects start without it; add `--example` to keep it, and read along with
[Anatomy of a feature](/docs/feature-anatomy/).

`--dry-run` shows what would be created and leaves the disk untouched. `--help` lists every flag.

[Creating a project](/docs/create-project/) goes through every question.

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

| App                   | Address                                                                  |
| --------------------- | ------------------------------------------------------------------------ |
| API                   | `http://localhost:3000`, with its reference at `/docs`                   |
| Web                   | `http://localhost:5174`                                                  |
| Showcase              | `http://localhost:4321`                                                  |
| Mobile (experimental) | `http://localhost:8081`, the Expo server a phone or simulator loads from |

`pnpm dev` starts every workspace with a `dev` script, and watches the shared packages so a change
to a schema reaches the apps at once. To run one app and the packages it uses:

```sh
pnpm exec turbo run dev --filter='@my-app/web...'
```

`pnpm services:down` stops the services and keeps the data. `pnpm services:reset` drops the
database and the bucket as well, the quickest way back to a clean migration run.

### If a port is taken

Another project may already use one of these ports. What happens depends on the app:

- **Web and mobile** exit, and `pnpm dev` then stops every app. In a terminal, Expo first offers the
  next port.
- **API** prints `EADDRINUSE` and waits, while the other apps keep running without it.
- **Showcase** moves to the next free port and prints the new address.

Stop the other project, or leave an app out:

```sh
pnpm exec turbo run dev --filter='!@my-app/mobile'
```

To move an app to another port for good, change it in every place that names it:

| App    | Its port                                                   | What else to change                                                                                        |
| ------ | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| API    | `PORT` in `apps/api/.env`                                  | `API_PUBLIC_URL` beside it, `VITE_API_URL` in `apps/web/.env`, `EXPO_PUBLIC_API_URL` in `apps/mobile/.env` |
| Web    | the `dev` script in `apps/web/package.json`                | `TRUSTED_ORIGINS` in `apps/api/.env`, and `docker/storage-cors.json`, applied by `pnpm services:up`        |
| Mobile | `--port` on the `dev` script in `apps/mobile/package.json` | nothing                                                                                                    |

The desktop app also reads the web address from `devUrl` in `apps/web/src-tauri/tauri.conf.json`. For
Postgres, Redis and RustFS, see [Docker](/docs/docker/#if-a-port-is-taken).

## Next steps

- Read [Project layout](/docs/project-layout/) before adding code, so each file lands where the
  checks expect it.
- Add your first endpoint with `pnpm kit generate api-domain`, described in
  [Code generators](/docs/generators/).
- Run `pnpm check` before every commit. [The quality gate](/docs/quality-gate/) explains each step.
- When you are ready to ship, [Deploying](/docs/deploying/) goes from the Docker images to a running
  product.
