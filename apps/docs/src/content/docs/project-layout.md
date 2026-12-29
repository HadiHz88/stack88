---
title: 'Project layout'
description: 'Where each kind of code goes, and the rules that keep the layers apart.'
section: 'Start here'
order: 4
lesson: boundaries
---

Every workspace has a README describing its own layout. This page is the map; follow its links for
the detail.

## The workspace

```tree
apps/                one folder per deployable app
  api/               the NestJS API
  web/               the React app, with its Tauri desktop shell
  mobile/            the Expo app, experimental
  showcase/          the Astro site
packages/            code more than one app uses, and the shared tool presets
  schemas/           Zod schemas
  contracts/         REST descriptors and the shared HTTP client
  i18n/              JSON catalogs and helpers
  ui/                presentational components
  table/             table behaviour over `ui`
  utils/             small shared helpers
  ts-config/         TypeScript presets
  oxlint-config/     lint presets and the architecture rules
  tailwind-config/   the theme
tooling/
  cli/               `kit`, the generators
infra/               the Pulumi program
```

Apps never import each other. Code moves into a package only when a second app needs it, and
nothing specific to one app goes into a package.

## Packages

`schemas`, `i18n` and `utils` depend on nothing else in the repository. `contracts` depends only on
`schemas`, and `table` only on `ui`. The `ui` package is presentational: components take props and
hold no state, data or URL logic, which belongs in a behaviour package such as `table`.

Apps consume each package's built `dist/`, so a package change needs a rebuild. `pnpm dev` at the
root watches them and rebuilds on save.

## Inside an app

**The API** splits by responsibility:

```tree
apps/api/src/
  api/
    <domain>/     one folder per domain: controller, service, module, specs
      <use-case>/ once a second use case brings its own controller (users/images/)
  core/           framework concerns with no domain knowledge: auth, cache, mail, storage
  lib/
    <vendor>/     one folder per third-party SDK
  database/       the Drizzle schema, relations and migrator
  config/         the validated environment and its config slices
```

A domain starts flat; once a second use case brings its own controller, each use case gets a folder
beside the files they share, still under one Nest module. A domain never imports another domain, a
controller never touches the database, and domains reach vendor SDKs only through `core/`, which
wires the integrations in `lib/`.

**The web and mobile apps** are sliced by feature:

```tree
src/
  routes/         URL structure only (web)
  features/
    <domain>/     api, components, hooks, model, utils, queries
  shared/         UI and utilities more than one feature uses
  lib/            app-wide infrastructure: env, API client, i18n, query client
```

Features never import each other. `lib/` never imports `shared/` or `features/`, and `shared/`
never imports `features/`.

## File names say what a file holds

Each file has one job, named by its suffix: `user.schema.ts` holds Zod schemas, `user.constants.ts`
constants, `user.types.ts` types, `user.utils.ts` pure functions, `users.mapper.ts` the functions
that turn a record into a response. React components and Astro pages
take one file each, named in PascalCase.

```tree
user.constants.ts   UPPER_SNAKE_CASE values, `as const`
user.schema.ts      Zod schemas, with bounds from `user.constants.ts`
user.types.ts       types only, no runtime imports
user.utils.ts       pure, stateless helpers
users.mapper.ts     toUser(): a record to the response a contract returns
users.service.ts    a Nest service
useSignIn.ts        one hook
```

Imports across folders go through an alias, `$/*` in web and the showcase and `@/*` in mobile, and
never climb with `../`.

## Who enforces this

None of it relies on memory. oxlint checks the file roles and imports, and dependency-cruiser
checks every boundary on this page, both as part of `pnpm check`. A file in the wrong place fails
the gate with the rule it broke. The full rule set is in
[AGENTS.md](https://github.com/HadiHz88/stack88/blob/master/AGENTS.md), the guide written for
contributors and coding agents. [Agent skills](/docs/agent-skills/) covers the task guides beside it.
