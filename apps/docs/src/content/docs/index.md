---
title: 'Introduction'
description: 'What stack88 is, what a new project contains, and when it is the right starting point.'
section: 'Start here'
order: 1
---

stack88 is a template for a TypeScript monorepo with several apps that ship separately but share
their contracts, authentication, translations and tooling. A new project starts with every app
already wired up and passing its checks, so the first commit you write is product code.

There is no product inside. Each app is the smallest working version of its stack: routing, auth,
database, cache, mail, storage and translations are in place, and the rest is up to you.

## What a project contains

| Workspace            | What it is                                                            |
| -------------------- | --------------------------------------------------------------------- |
| `apps/api`           | NestJS 12 with Drizzle, better-auth, and an OpenAPI reference         |
| `apps/web`           | React 19 and Vite 8, TanStack Router and Query, a Tauri desktop shell |
| `apps/mobile`        | Expo 57 and React Native, signed in through the same better-auth      |
| `apps/showcase`      | An Astro 7 static site in English, French and Arabic                  |
| `infra`              | A Pulumi program, ready for the cloud you choose                      |
| `packages/schemas`   | Zod 4 schemas every app shares                                        |
| `packages/contracts` | REST endpoint descriptors and one typed HTTP client                   |
| `packages/i18n`      | The translation catalogs the API, web and mobile apps read            |
| `packages/ui`        | Base UI and Tailwind v4 components                                    |
| `packages/table`     | Data tables with URL state and server pagination, built on `ui`       |
| `tooling/cli`        | `kit`, the generators that write code the way the repository expects  |

You keep only the apps you need. The scaffolder removes the rest, along with every line of
configuration that mentions them.

## What holds it together

Three things keep the apps consistent as the code grows, whoever writes it:

- **Shared contracts.** A Zod schema validates the API's input, documents it in OpenAPI and types the
  client the web and mobile apps call. See [Shared contracts](/docs/contracts/).
- **One quality gate.** `pnpm check` runs formatting, lint, build, typecheck, tests, unused-code
  detection and import boundaries. CI runs the same steps. See
  [The quality gate](/docs/quality-gate/).
- **Generators that pass the gate.** `pnpm kit generate api-domain` writes a schema, a contract, a
  Nest module and their tests that pass every check as written. See
  [Code generators](/docs/generators/).

## Problems it already solves

Each of these works in a new project, and has a page on how it is done and how to change it:

| You need                                         | Page                                                |
| ------------------------------------------------ | --------------------------------------------------- |
| Sign-in with passwords, codes, links or passkeys | [Sign-in methods](/docs/sign-in/)                   |
| Emails you can design, preview and not lose      | [Email](/docs/email/)                               |
| Several languages, one of them right to left     | [Internationalization](/docs/internationalization/) |
| Your own brand, and a dark mode                  | [Theming and dark mode](/docs/theming/)             |
| Buttons, forms and dialogs that match            | [UI components](/docs/ui-components/)               |
| Lists with paging, sorting, search and filters   | [Data tables](/docs/data-tables/)                   |
| Work that runs on a clock, once across instances | [Scheduled jobs](/docs/scheduled-jobs/)             |
| Uploads that do not go through the API           | [File uploads](/docs/file-uploads/)                 |
| Errors people can read and code can branch on    | [Error handling](/docs/error-handling/)             |
| Admins, roles and bans                           | [Users and roles](/docs/users-and-roles/)           |
| Rate limits, CORS and CSRF protection            | [API security](/docs/api-security/)                 |
| Logs, health checks and an API reference         | [Logs, health and API reference](/docs/monitoring/) |
| A native window on macOS, Windows and Linux      | [Desktop app](/docs/desktop-app/)                   |
| Local services and production images             | [Docker](/docs/docker/)                             |
| Settings checked before an app starts            | [Environment variables](/docs/environment/)         |
| A path from your machine to production           | [Deploying](/docs/deploying/)                       |
| Coding agents that follow the conventions        | [Agent skills](/docs/agent-skills/)                 |

## When to use it

stack88 suits a product that needs more than one client on one API: a web app and a mobile app, an
admin and a public site, or a desktop build of the web app. It also suits a team, or a coding agent,
that benefits from the rules being enforced by tools rather than remembered.

For a single static site or a single API, a framework's own starter is smaller and will serve you
better.

Ready to start? [Getting started](/docs/getting-started/) takes you from an empty directory to every
app running.
