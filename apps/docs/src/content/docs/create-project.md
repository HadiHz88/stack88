---
title: 'Creating a project'
description: 'Every question the scaffolder asks, the flag that answers it, and what three different projects look like.'
section: 'Scaffolder'
order: 1
---

`@stack88/create` turns the template into your project. It copies the template, removes what you do
not want, renames what is left, and can set the result up so it is ready to run.

## Run it

:::npm-notice
**The npm command is not available yet.** The package is not on npm, so run the scaffolder
from a copy of the template for now.
:::

[Getting started](/docs/getting-started/#create-a-project) shows the two ways to start: the npm
command, and a repository made from the GitHub template. The examples on this page come from a third,
which writes the project to a new folder and leaves the template as it was:

```sh
git clone https://github.com/HadiHz88/stack88.git
cd stack88
pnpm install
pnpm --filter @stack88/create build
node tooling/create/bin/create.js ../my-app --template .
```

`--template .` starts from the clone itself rather than downloading a release. The new project is
written to `../my-app`, and the clone can be deleted afterwards.

The questions and flags are the same every way. With npm, `pnpm create @stack88 my-app` replaces all
five lines.

## The questions

| It asks for             | Default                  | Flag                       | With `-y` |
| ----------------------- | ------------------------ | -------------------------- | --------- |
| Project name            | `my-app`                 | the directory, or `--name` | required  |
| npm scope               | `@` and the project name | `--scope @acme`            | the same  |
| Apps to keep            | all five                 | `--apps api,web`           | all five  |
| The Tauri desktop shell | yes                      | `--desktop`                | yes       |
| The posts example       | no                       | `--example`                | no        |
| `.env` files            | yes                      | `--env`                    | no        |
| Installing dependencies | yes                      | `--install`                | no        |
| Git and a first commit  | yes                      | `--git`                    | no        |

Each yes or no flag has an opposite, such as `--no-desktop`. A flag answers its question, so the
scaffolder asks only what is left. It then shows a summary and asks for a last confirmation before
it writes anything.

With `-y`, or without a terminal, as in CI and coding agents, it asks nothing. The last column is
what it does then: the project is the same, but nothing runs after the files are written unless you
pass `--env`, `--install` or `--git`.

### Name and scope

Both are kebab-case. The name goes into the root `package.json` and the names of the databases. The
scope replaces `@stack88` in every package name and import, so `@stack88/schemas` becomes
`@my-app/schemas`. If you pass a directory, its name is the project name.

### Apps

| App        | What you keep                                        |
| ---------- | ---------------------------------------------------- |
| `api`      | The NestJS API, with Postgres, Redis and better-auth |
| `web`      | The React app, with an optional desktop shell        |
| `mobile`   | The Expo app                                         |
| `showcase` | The Astro static site                                |
| `infra`    | The Pulumi program                                   |

An app you leave out goes with every line of root configuration that names it: Turborepo, knip, the
import boundaries, CI. Without the API, the Docker services and their scripts go too. Every shared
package stays, whichever apps you pick.

### Desktop shell and posts example

The desktop shell is asked about only when you keep the web app, and the posts example only when you
keep the API. The example is a finished feature to read, explained in
[Anatomy of a feature](/docs/feature-anatomy/).

### Setup

- **`.env` files** are copied from the `.env.example` of the API, web and mobile apps you kept. The
  API's file gets a new `BETTER_AUTH_SECRET`.
- **Installing** first brings the lockfile in line with the apps you kept, then runs `pnpm install`.
- **Git** gets a repository and one commit of the starting point. If git has no `user.email`, the
  repository is created without the commit.

## Examples

The output below comes from real runs. The home directory is shortened, and `…` marks lines left
out.

### Everything

Run with no directory and no flags but the template, and press Enter at every question:

```text title="node tooling/create/bin/create.js --template ."
◆ @stack88/create v0.14.0
? Project name: my-app
? npm scope: @my-app
? Apps to keep (space toggles, enter confirms): api, web, mobile, showcase, infra
? Keep the Tauri desktop shell? Yes
? Include the posts example, a finished feature to read? No
? Write .env files with a fresh auth secret? Yes
? Install dependencies with pnpm? Yes
? Initialize git and commit? Yes

~/stack88/my-app
  name my-app, scope @my-app, from .
  keeps api, web, mobile, showcase, infra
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
changelog, release workflow and contribution files.

### API and web only

No questions, no desktop shell, and nothing set up:

```sh
node tooling/create/bin/create.js ../api-web --template . --apps api,web --no-desktop -y
```

```text title="Output"
~/api-web
  name api-web, scope @api-web, from .
  keeps api, web, drops mobile, showcase, infra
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
Edited
  knip.json
  tsconfig.depcruise.json
  .prettierrc.json
  turbo.json
  package.json
  .github/workflows/ci.yml
  pnpm-workspace.yaml
  .claude/launch.json
  apps/web/package.json
  apps/web/README.md
Renamed the project in 299 files.
These docs still mention a dropped app; trim them when you are ready:
  .agents/skills/add-feature/SKILL.md
  …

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
scaffolder edits configuration but not prose, so it lists the documents that still mention an app
you dropped.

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

### The Astro site only

```sh
node tooling/create/bin/create.js ../site --template . --apps showcase -y
```

```text title="Output"
~/site
  name site, scope @site, from .
  keeps showcase, drops api, web, mobile, infra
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

## Other flags

- `--dry-run` does the whole job in a temporary directory, prints the report and deletes it. Your
  disk is left as it was.
- `--here` turns the current directory into the project instead of creating a new one. It is for a
  repository made with GitHub's **Use this template** button.
- `--template <source>` starts from somewhere else: a local checkout, as above, or a repository such
  as `github:you/your-fork`.
- `--help` lists every flag.

The scaffolder refuses to write into a directory that is not empty.

Next, [run the project](/docs/getting-started/#run-it), or write your first endpoint with
[the code generators](/docs/generators/).
