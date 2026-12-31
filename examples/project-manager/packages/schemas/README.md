# @project-manager/schemas

The contracts apps share. Zod 4 schemas and the types inferred from them, framework-independent: no
Nest decorators, no React, no Astro, no database types, nothing that reads the environment. If a
schema only makes sense inside one app, it belongs in that app (`features/<domain>/model/` in web,
beside the domain in the API), not here.

```sh
pnpm --filter @project-manager/schemas build   # tsc -p tsconfig.build.json -> dist/
pnpm --filter @project-manager/schemas test
```

## Consumers resolve `dist`

`exports` points at `./dist/index.js` and `./dist/index.d.ts`, so a change to `src/` is invisible
until the package is rebuilt — the types still check against the old build while the runtime value is
stale or missing. Two ways to stay correct:

- `pnpm dev` at the root runs this package's `dev` script (`tsc --watch`) alongside the apps.
- `pnpm build` at the root builds packages before apps, so a one-off is
  `pnpm --filter @project-manager/schemas build`.

## What is in it

One file per role and entity under `src/` (`user.schema.ts`, `user.types.ts`, `user.constants.ts`,
…), re-exported by name from `src/index.ts`:

- **`user.*`** — `userSchema`, the user record as it crosses the wire (`id`, `email`, `name`,
  optional `image` and `role`, `createdAt`, `updatedAt`), with the timestamps as ISO strings rather
  than `Date`. The API parses its `users` row through it on the way out of `GET /v1/users/me`
  (`users.mapper.ts`); the clients parse the same schema on the way in. That is why the timestamps
  are strings: `userSchema.parse(await response.json())` has to work unchanged in a browser.
  `updateProfileSchema` is the body of `PATCH /v1/users/me`, with the name bounds in
  `user.constants.ts`.
- **`identity.*`** — proving who you are before a sensitive change: `identityRequirementSchema` (what
  the account has to give), `identityProofSchema` (what the person gave), and the bodies of the email
  change and account deletion routes.
- **`error.*`** — `apiErrorSchema`, the one shape every API error arrives in (`statusCode`,
  `error`, optional `errorCode`, `message` and optional `ctx`), and `ERROR_CODES`, the codes
  `errorCode` can carry. `HttpExceptionFilter` type-checks what it emits against it and
  `@project-manager/contracts/client`'s `ApiError` parses responses with it, so the envelope has one
  definition rather than one per consumer. `ctx` is a `looseObject`: `validationErrors` is typed,
  because the API's global validation pipe produces it on any route carrying a schema, and unknown
  keys survive so a route can attach its own context without a change here.
- **`page.*`** — `pageQuerySchema`, `sortSchema(fields)` and `pageSchema(item)`: the paging
  contract for list endpoints (`?page=&pageSize=&sort=&q=` in, `{ items, total, page, pageSize }`
  out). The bounds live in `page.constants.ts`. `@project-manager/table` repeats the same defaults in its
  own constants, because the package graph keeps it from importing this package. See "Lists and
  paging" in `apps/api/README.md`.
- **`managed-user.*`** — the admin side of users: `managedUserSchema` (a user plus `banned`), the
  list query and page, `usersSelectionSchema` and `setUsersRoleSchema` for the bulk routes (at most
  `USER_BULK_MAX` ids), `bulkResultSchema` (`{ updated }`), and `ADMIN_ROLE` / `USER_ROLES`.
- **`image-upload.*`** — what every image upload shares: `imageUploadRequestSchema(maxBytes)`
  (`contentType` out of `IMAGE_CONTENT_TYPES`, `contentLength`) and `imageUploadSchema`, the signed
  upload the API answers.
- **`user-image.*`** — the profile image: its upload request, capped at `USER_IMAGE_MAX_BYTES`, and
  the `{ key }` that confirms it.
- **`auth-config.*`** — `authConfigSchema`, the answer of `GET /v1/auth/config` (the enabled sign-in
  methods out of `AUTH_METHODS`, the `SOCIAL_PROVIDERS` with keys and the email verification mode),
  so clients draw the matching pages.
- **`request-id.*`** — `REQUEST_ID_HEADER`, the response header that carries a request's id.

The session user inside `apps/web` and `apps/mobile` is typed from the better-auth client's
inference instead — that shape is better-auth's to define, and the client follows the API's plugins
automatically.

## Adding an entity

1. Files per role in `src/`: `<entity>.schema.ts` for the schemas, `<entity>.types.ts` for the
   inferred types (`export type Post = z.infer<typeof postSchema>`), and `<entity>.constants.ts`
   for any bounds the schemas read.
2. Re-export each name from `src/index.ts`; the package has one entry point.
3. A `<entity>.schema.spec.ts` beside it covering what the schema is meant to reject — the bounds
   are the contract.
4. Rebuild before the consuming app is expected to see it.

## Zod 4 notes

Use current APIs only: top-level `z.email()`, `z.uuid()`, `z.url()`, `z.iso.datetime()` — not
`z.string().email()`. Custom messages are `{ error: '…' }`, not `{ message: '…' }`. Prefer
`z.enum([...])` over `z.nativeEnum`. Optional-and-nullable is `.nullish()`.

Zod is a real `dependency` here, not a peer: every consumer already depends on the same major, and
keeping it a plain dependency is what lets `dist` be consumed without the app re-declaring it.
