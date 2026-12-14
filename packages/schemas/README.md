# @stack88/schemas

The contracts apps share. Zod 4 schemas and the types inferred from them, framework-independent: no
Nest decorators, no React, no Astro, no database types, nothing that reads the environment. If a
schema only makes sense inside one app, it belongs in that app (`features/<domain>/model/` in web,
beside the domain in the API), not here.

```sh
pnpm --filter @stack88/schemas build   # tsc -p tsconfig.build.json -> dist/
pnpm --filter @stack88/schemas test
```

## Consumers resolve `dist`

`exports` points at `./dist/index.js` and `./dist/index.d.ts`, so a change to `src/` is invisible
until the package is rebuilt — the types still check against the old build while the runtime value is
stale or missing. Two ways to stay correct:

- `pnpm dev` at the root runs this package's `dev` script (`tsc --watch`) alongside the apps.
- `pnpm build` at the root builds packages before apps, so a one-off is
  `pnpm --filter @stack88/schemas build`.

## What is in it

`userSchema` — better-auth's user as it crosses the wire (`id`, `email`, `name`, optional `image`,
`createdAt`, `updatedAt`), with the timestamps as ISO strings rather than `Date`. The API narrows
better-auth's wider record and parses it on the way out of `GET /users/me`; the web app parses the
same schema on the way in. That is why the timestamps are strings:
`userSchema.parse(await response.json())` has to work unchanged in a browser.

`apiErrorSchema` — the one shape every API error arrives in (`statusCode`, `error`, `message` and an
optional `ctx`). `HttpExceptionFilter` type-checks what it emits against it and `apps/web`'s
`api-client.ts` parses responses with it, so the envelope has one definition rather than one per
consumer. `ctx` is a `looseObject`: `validationErrors` is typed, because the API's global validation
pipe produces it on any route carrying a schema, and unknown keys survive so a route can attach its
own context without a change here.

`pageQuerySchema`, `sortSchema(fields)` and `pageSchema(item)`: the paging contract for list
endpoints (`?page=&pageSize=&sort=&q=` in, `{ items, total, page, pageSize }` out). The bounds live
in `page.constants.ts`. `@stack88/table` repeats the same defaults in its own constants, because
the package graph keeps it from importing this package. See "Lists and paging" in
`apps/api/README.md`.

The session user inside `apps/web` is typed from the better-auth client's inference instead — that
shape is better-auth's to define, and the client follows the API's plugins automatically.

## Adding an entity

1. A new file per entity in `src/`, exporting the schema and its inferred type
   (`export type Post = z.infer<typeof postSchema>`).
2. Re-export it from `src/index.ts`; the package has one entry point.
3. A `*.spec.ts` beside it covering what the schema is meant to reject — the bounds are the contract.
4. Rebuild before the consuming app is expected to see it.

## Zod 4 notes

Use current APIs only: top-level `z.email()`, `z.uuid()`, `z.url()`, `z.iso.datetime()` — not
`z.string().email()`. Custom messages are `{ error: '…' }`, not `{ message: '…' }`. Prefer
`z.enum([...])` over `z.nativeEnum`. Optional-and-nullable is `.nullish()`.

Zod is a real `dependency` here, not a peer: every consumer already depends on the same major, and
keeping it a plain dependency is what lets `dist` be consumed without the app re-declaring it.
