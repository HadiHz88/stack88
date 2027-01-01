---
title: 'Flags and examples'
description: 'Create a project in one command, preview it first, and see the output of three real runs.'
section: 'Scaffolder'
order: 2
---

Every question the scaffolder asks has a flag, listed on
[Creating a project](/docs/create-project/#the-questions). With `-y` it asks nothing, which is what CI
and coding agents need. This page covers the other flags, then three projects from start to finish.

The commands run the scaffolder from a clone of the template. With npm, `pnpm create @stack88` takes
the place of `node tooling/create/bin/create.js` and `--template .` goes away.

## Common commands

A project ready to run, with no questions:

```sh
node tooling/create/bin/create.js ../my-app --template . -y --env --install --git
```

The same project without the desktop shell, and with the posts example to read:

```sh
node tooling/create/bin/create.js ../my-app --template . -y --no-desktop --example
```

A [smaller start](/docs/create-project/#a-smaller-start), for a first project:

```sh
node tooling/create/bin/create.js ../my-app --template . -y --small
```

An English-only project:

```sh
node tooling/create/bin/create.js ../my-app --template . -y --languages en
```

A look at what would happen, with nothing written:

```sh
node tooling/create/bin/create.js ../my-app --template . -y --dry-run
```

## Other flags

- `--dry-run` does the whole job in a temporary directory, prints the report and deletes it. Your
  disk is left as it was.
- `--here` turns the current directory into the project instead of creating a new one. It is for a
  repository made with GitHub's **Use this template** button.
- `--template <source>` starts from somewhere else: a local checkout, as here, or a repository such
  as `github:you/your-fork`.
- `--help` lists every flag.

The rest of the page shows three real runs. The home directory is shortened, and `…` marks lines left out.

## Everything

Run with no directory and no flags but the template, and press Enter at every question:

```text title="node tooling/create/bin/create.js --template ."
◆ @stack88/create v0.14.0
? Project name: my-app
? Name people will see: My App
? npm scope: @my-app
? Start small? The API and the web app, with email and password sign-in. No
? Apps to keep (space toggles, enter confirms): api, web, mobile, showcase, infra
? Languages besides English (space toggles, enter confirms): fr, ar
? Keep the Tauri desktop shell? Yes
? Include the posts example, a finished feature to read? No
? Write .env files with a fresh auth secret? Yes
? Install dependencies with pnpm? Yes
? Initialize git and commit? Yes

~/stack88/my-app
  name my-app, shown as My App, scope @my-app, from .
  keeps api, web, mobile, showcase, infra
  languages en, fr, ar
  desktop shell kept
  posts example left out
  then .env files, pnpm install, git
? Create it? Yes
✔ Downloading the template 13.2s
✔ Shaping the project 40.8s
✔ Initializing git 0.2s
✔ Installed 1413 packages 2m 57s
  1413 reused · 0 downloaded
✔ Committing the starting point 10.0s

Removed
  apps/docs
  …
  the posts example (--example keeps it)
Renamed the project in 329 files.
Wrote
  apps/api/.env
  apps/web/.env
  apps/mobile/.env
Initialized git and committed the starting point.

Ready. Next:
  cd my-app
  pnpm services:up
  pnpm --filter @my-app/api db:migrate
  pnpm dev
```

With no directory, the project lands inside the folder you ran it from, here the clone, so move it out
before you delete the clone.

Under `Removed`, `apps/docs` is this site. It goes from every new project, with the template's own
changelog, roadmap, release workflow and contribution files.

## API and web only

No questions, no desktop shell, and nothing set up:

```sh
node tooling/create/bin/create.js ../api-web --template . --apps api,web --no-desktop -y
```

```text title="Output"
~/api-web
  name api-web, shown as Api Web, scope @api-web, from .
  keeps api, web, drops mobile, showcase, infra
  languages en, fr, ar
  desktop shell dropped
  posts example left out
  then nothing else
…
Removed
  …
  the posts example (--example keeps it)
  apps/mobile
  apps/showcase
  infra
  apps/web/src-tauri
  the code only the desktop app needs
  .agents/skills/expo-dev-client
  .agents/skills/expo-native-ui
  .agents/skills/astro
Edited
  knip.json
  tsconfig.depcruise.json
  .prettierrc.json
  turbo.json
  package.json
  .github/workflows/ci.yml
  .github/dependabot.yml
  pnpm-workspace.yaml
  .claude/launch.json
Renamed the project in 299 files.

Ready. Next:
  cd ../api-web
  pnpm install
  cp apps/api/.env.example apps/api/.env   # then set BETTER_AUTH_SECRET
  cp apps/web/.env.example apps/web/.env
  pnpm services:up
  pnpm --filter @api-web/api db:migrate
  pnpm dev
```

The steps nobody ran, such as the install and the `.env` files, move to the list at the end. The
README, `AGENTS.md` and the agent skills describe only the apps you kept; if another document still
mentions one you dropped, the report names it.

```tree
api-web/
  apps/
    api/
    web/              without `src-tauri/`
  packages/           all nine, whichever apps you keep
  tooling/
    cli/              `kit`, the code generators
  docker/
  compose.yaml        Postgres, Redis and RustFS
  AGENTS.md           the conventions, for people and coding agents
  package.json
```

## The Astro site only

```sh
node tooling/create/bin/create.js ../site --template . --apps showcase -y
```

```text title="Output"
~/site
  name site, shown as Site, scope @site, from .
  keeps showcase, drops api, web, mobile, infra
  languages en, fr, ar
  then nothing else
…
Removed
  …
  apps/api
  apps/web
  apps/mobile
  infra
  compose.yaml
  docker
…
Renamed the project in 74 files.
…
Ready. Next:
  cd ../site
  pnpm install
  pnpm dev
```

Without the API there are no services to start and no database to migrate, so `compose.yaml` and the
`services:*` scripts are gone and three commands are left.

Next, [run the project](/docs/getting-started/#run-it).
