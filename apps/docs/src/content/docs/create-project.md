---
title: 'Creating a project'
description: 'Every question the scaffolder asks, what each answer keeps, and what it leaves out.'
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
command, and a repository made from the GitHub template. The commands on this page use a third,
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

The scaffolder runs on Node 24 or later, but the project needs Node 26. On another version it says so
before the first question, and you can switch once the files are written.

## The questions

| It asks for             | Default                     | Flag                       | With `-y` |
| ----------------------- | --------------------------- | -------------------------- | --------- |
| Project name            | `my-app`                    | the directory, or `--name` | required  |
| The name people see     | the name as words, `My App` | `--title "My App"`         | the same  |
| npm scope               | `@` and the project name    | `--scope @acme`            | the same  |
| A smaller start         | no                          | `--small`                  | no        |
| Apps to keep            | all five                    | `--apps api,web`           | all five  |
| Languages               | English, French and Arabic  | `--languages en,fr`        | all three |
| The Tauri desktop shell | yes                         | `--desktop`                | yes       |
| The posts example       | no                          | `--example`                | no        |
| `.env` files            | yes                         | `--env`                    | no        |
| Installing dependencies | yes                         | `--install`                | no        |
| Git and a first commit  | yes, or no inside a repo    | `--git`                    | no        |

Each yes or no flag has an opposite, such as `--no-desktop`. A flag answers its question, so the
scaffolder asks only what is left. It then shows a summary and asks for a last confirmation before
it writes anything.

With `-y`, or without a terminal, as in CI and coding agents, it asks nothing. The last column is
what it does then: the project is the same, but nothing runs after the files are written unless you
pass `--env`, `--install` or `--git`.

### Name, title and scope

The name and the scope are kebab-case. The name goes into the root `package.json` and the names of the databases. The
scope replaces `@stack88` in every package name and import, so `@stack88/schemas` becomes
`@my-app/schemas`. If you pass a directory, its name is the project name.

The title is what people read: in the web app's header and page titles, in emails, in authenticator
apps and passkey prompts, and as the name of the desktop and mobile apps. To change it later, edit
`appName` in each `packages/i18n/locales/<locale>/common.json`, the `<title>` in
`apps/web/index.html` and `AUTH_APP_NAME` in `apps/api/src/lib/better-auth/better-auth.constants.ts`.

### A smaller start

Say yes if this is your first project here, or if you would rather add things than find them. You get
the API and the web app, in English, and the scaffolder then asks only which other languages to keep.

The web app starts with one way to sign in, an email and a password, along with email confirmation,
password reset and active sessions. It leaves out:

- the screens for email codes, magic links, passkeys, two-step verification, Google, Apple and GitHub
- the component catalogue at `/ui`, which [this site has too](/ui/)

The API keeps the code for every method and its tables. Only passwords are on, through
`AUTH_METHODS=password` in `apps/api/.env.example`, so a screen you add later needs no migration.

Everything else is the same as in a full project: the conventions, the tests, the generators and the
checks. To add a screen or the catalogue later, create a full project in another folder and copy it from there.

`--small` is a starting point for the other flags: `--small --apps api,web,mobile --languages en,fr`
adds the mobile app and French.

### Apps

| App        | What you keep                                        |
| ---------- | ---------------------------------------------------- |
| `api`      | The NestJS API, with Postgres, Redis and better-auth |
| `web`      | The React app, with an optional desktop shell        |
| `mobile`   | The Expo app, still experimental                     |
| `showcase` | The Astro static site                                |
| `infra`    | The Pulumi program                                   |

An app you leave out goes with every line of root configuration that names it: Turborepo, knip, the
import boundaries, CI. The README, `AGENTS.md` and the agent skills lose what they say about it, too.
Without the API, the Docker services and their scripts go too. Every shared
package stays, whichever apps you pick.

### Languages

The template speaks English, French and Arabic. Keep the ones your product needs: every sentence you
add later is written once per language, and Arabic needs six forms for a counted one. English always
stays, because the other languages fall back to it.

A language you leave out goes from the apps, the emails, the API's messages and the showcase. With
English alone, the apps show no language switcher. You can
[add any language later](/docs/internationalization/#add-a-language), and the switcher comes back.

### Desktop shell and posts example

The desktop shell is asked about only when you keep the web app, and the posts example only when you
keep the API. The example is a finished feature to read, explained in
[Anatomy of a feature](/docs/feature-anatomy/).

Without the desktop shell, the code that exists only for it goes too: the web app's token storage and
window styles, and the API's bearer token sign-in.

### Setup

- **`.env` files** are copied from the `.env.example` of the API, web and mobile apps you kept. The
  API's file gets a new `BETTER_AUTH_SECRET`.
- **Installing** first brings the lockfile in line with the apps you kept, then runs `pnpm install`.
- **Git** gets a repository and one commit of the starting point. If git has no `user.email`, the
  repository is created without the commit.

The scaffolder refuses to write into a directory that is not empty.

Next, see [what three projects look like](/docs/scaffolder-flags/), [run the
project](/docs/getting-started/#run-it), or write your first endpoint with
[the code generators](/docs/generators/).
