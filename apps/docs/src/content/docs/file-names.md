---
title: 'File names and roles'
description: 'The end of a file name says what is inside, and the linter holds it to that.'
section: 'Conventions'
order: 4
---

The last part of a name before `.ts` is the file's role: `users.service.ts`, `posts.constants.ts`.
You know what is inside before you open it, and so does an agent searching the project.

## The roles

| Name ends in    | Holds                                   |
| --------------- | --------------------------------------- |
| `.constants.ts` | fixed values, in `UPPER_SNAKE_CASE`     |
| `.types.ts`     | types, and nothing that runs            |
| `.schema.ts`    | Zod schemas                             |
| `.contract.ts`  | endpoints                               |
| `.utils.ts`     | pure functions                          |
| `.mapper.ts`    | `to…()` functions that shape a response |
| `.factory.ts`   | `create…()` functions                   |
| `.queries.ts`   | TanStack Query options                  |
| `.api.ts`       | the functions that call the API         |
| `.store.ts`     | a Zustand store                         |
| `.styles.ts`    | styles                                  |
| `.spec.ts`      | tests, beside the file they cover       |

NestJS files keep the names Nest gives them, such as `.module.ts`, `.controller.ts`, `.service.ts`
and `.guard.ts`. Components are `PascalCase.tsx`, and hooks are `useSomething.ts`. Each of those
files holds one component or one hook. `AGENTS.md` has the complete list.

## Why not one file?

A type or a constant kept beside a service can only be used by importing the service, with its
database and everything else. In a file of its own, a test, a component or a migration can import it
alone. It also keeps files short enough to read in one go.

Split by role when the second role appears. A feature with no constants has no constants file.

## Exports

- **Named exports only.** Everyone uses the same name for the same thing, so a search finds every
  use. The exceptions are files a tool requires a default export from, such as config files.
- **No `export *`.** An entry file lists what it exports.
- **No `index.ts` inside an app.** Import the file itself. Only packages have an entry file.

## Imports

Use the app's alias to reach another folder, and `./` for a file in the same one. The aliases are
`$/` in the web app and the showcase, and `@/` in the mobile app. The API has no alias: it uses
relative paths that end in `.js`.

```ts
import { useMe } from '$/features/users/hooks/useMe';

import { ProfileImageCard } from './ProfileImageCard';
```

Prettier sorts imports, so leave the order to it.

## What checks it

`pnpm lint` fails on a function in a `.constants.ts` file, a value in a `.types.ts` file, a type
declared inside a service, or a wildcard export. In the apps with an alias it also refuses `../`.
Whether a name is a good one is for a reviewer.
