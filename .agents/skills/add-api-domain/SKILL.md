---
name: add-api-domain
description: Scaffold a new NestJS domain in apps/api with shared Zod 4 schemas, REST contracts, Swagger metadata, Drizzle access, unit tests, and PGlite e2e coverage. Use when adding an API endpoint, controller, service, or backend domain in this monorepo.
---

# Add an API Domain

Follow this sequence so the new domain passes `oxlint`, `depcruise`, `knip`, and `vitest` on the first try.

## 0. Generate the skeleton

`pnpm kit generate api-domain <plural-kebab-name> [--entity <singular>] [--table | --owned] -y` writes steps 1–3 and the unit tests of step 4
(schemas with a spec, a paged `GET /v1/<name>` list contract, module/controller/service with a spec, and with
`--table` a Drizzle table plus row mapping) and updates both package indexes, `app.module.ts`, and the
table index. Use `--owned` when each record belongs to the signed-in user: it adds the `user_id` column,
create, read, update and delete, and an e2e spec that keeps other users out. Add `--dry-run` to see the files first. Then extend the generated files by hand (more
fields, endpoints, e2e tests) following the rest of this guide, and run
`pnpm --filter @stack88/api db:generate` if you added a table.

If the domain is `--owned` and needs pages in `apps/web`, run `pnpm kit generate web-feature <plural-kebab-name>`
before you change its fields (see the `add-feature` skill).

The list is paged: `<entity>ListQuerySchema` extends `pageQuerySchema` with a `sort` from
`sortSchema(<ENTITY>_SORT_FIELDS)`, and the response is `pageSchema(<entity>Schema)`. To sort on
another column, add it to `<ENTITY>_SORT_FIELDS` and to the service's `sortColumns` map, which
`orderBySort` (`apps/api/src/database/pagination.utils.ts`) reads. See "Lists and paging" in
`apps/api/README.md`.

## 1. Shared schemas (`packages/schemas`)

Add role-suffixed files under `packages/schemas/src/`:

- `<entity>.constants.ts` — `UPPER_SNAKE_CASE` numeric/string bounds (`as const`).
- `<entity>.schema.ts` — Zod 4 schemas using top-level helpers (`z.uuid()`, `z.email()`, `z.url()`, `z.iso.datetime()`, `{ error: '…' }`). Import bounds from `./<entity>.constants.js`.
- `<entity>.types.ts` — `export type Foo = z.infer<typeof fooSchema>;` (`import type` only, `type` not `interface`).
- `<entity>.schema.spec.ts` — colocated schema tests.
- Re-export explicitly from `packages/schemas/src/index.ts` (no `export *`).

## 2. REST contract (`packages/contracts`)

Add `packages/contracts/src/<domain>.contract.ts` using `defineEndpoint`:

```ts
import { createPostSchema, postSchema } from '@stack88/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const postsContract = {
  create: defineEndpoint({
    method: 'POST',
    path: '/v1/posts',
    body: createPostSchema,
    response: postSchema,
  }),
} as const;
```

- A `POST` answers `201` and everything else `200`. For any other status, add `status` to the
  contract (`status: 200` on a `POST` that creates nothing).
- Re-export explicitly from `packages/contracts/src/index.ts`.
- Rebuild shared packages before typechecking apps:
  `pnpm --filter @stack88/schemas --filter @stack88/contracts build`

## 3. NestJS domain (`apps/api/src/api/<domain>/`)

Create small, single-responsibility files (ESM `.js` extensions on all relative imports; no barrel `index.ts`):

- `<domain>.constants.ts`, `<domain>.types.ts`, `<domain>.utils.ts` (only as needed)
- `<domain>.mapper.ts` — pure `to<Entity>()` functions that turn a row into the response a contract returns, returning `<entity>Schema.parse({...})` so a bad row fails loudly. Services and controllers call a mapper; they never map inline or in a private method. Give each mapper a colocated `*.mapper.spec.ts`.
- `<domain>.service.ts` — injects `@InjectDrizzle() private readonly db: DrizzleDb` (from `../../database/database.types.js`) and any config slice via `ConfigModule.forFeature(fooConfig)` + `FooConfig` (never import `config/env.ts`).
- `<domain>.controller.ts` — delegates all DB work to the service; never imports `database/` or `drizzle-orm`.
  - Auth decorators come from `../../core/auth/auth.decorators.js` (`Session`, `AllowAnonymous`) — never `@thallesp/nestjs-better-auth` or `better-auth`.
  - `@Endpoint(contract, { summary, response })` from `../../core/http/endpoint.decorators.js` serves the contract's method, path, version and status, documents its response, and fails typecheck when the handler returns another shape. Leave the handler's return type off, and keep `@Controller()` without a path: the contract path is complete. A route with no contract, such as a file stream, stays a plain `@Get('<domain>/…')` with its full path after the version.
  - Validate request payloads on the parameter decorator so Nest 12 validation and Swagger share one declaration:

```ts
@Endpoint(postsContract.create, { summary: 'Create a post', response: 'The new post.' })
create(
  @Session() session: AuthSession,
  @Body({ schema: postsContract.create.body }) body: CreatePostInput,
) {
  return this.postsService.create(session.user.id, body);
}
```

- `<domain>.module.ts` — registers controller & service.
- Register `<Domain>Module` in `apps/api/src/app.module.ts`.

A domain starts flat. Once a second use case brings its own controller, give each use case a folder beside the files they share (`users/images/`, `users/admin/`), each with its own controller, service, mapper and e2e spec, all still registered in the one `<Domain>Module`. Never split a domain into folders by layer (`controllers/`, `services/`) or into Nest sub-modules.

## 4. Tests

- Unit tests colocated beside what they cover: `<domain>.mapper.spec.ts` for the mapper, and `<domain>.service.spec.ts` for logic a service holds beyond its queries, built with `Test.createTestingModule` (dependencies through `{ provide, useValue }`). Never fake the Drizzle query chain: a test that does asserts its own fake, and the queries belong in the e2e test below.
- End-to-end test `<domain>.e2e.spec.ts` beside it: `createInMemoryTestApp()` from `apps/api/src/test/` in `beforeAll` (return `api.close`), `signUp()` for the users it needs, then `api.adapter.inject({ method, url, headers, payload })` against the in-process PGlite DB (no Docker, no listening sockets).
  - Send `WEB_JSON_HEADERS` (`apps/api/src/test/test.constants.ts`: JSON content type and a trusted web `origin`) plus the session `cookie`, as the web client does, so each request meets the same CORS, CSRF and Better Auth origin checks it meets in production.
  - For an admin-only route, sign the user up, then set `role: 'admin'` on their row through `api.app.get<DrizzleDb>(getDrizzleToken())`, as `users/admin/users-admin.e2e.spec.ts` does. Each file signs up its own users; never rely on another test's.

## 5. Boundaries to respect

- `api/<domain>/` never imports sibling `api/<other>/` or `lib/<vendor>/`.
- `*.controller.ts` never imports `database/` or `drizzle-orm`.
- Named exports everywhere; no `export *`; no `index.ts` barrel inside `apps/api/src/api/`.

## 6. Verify

```bash
pnpm --filter @stack88/api typecheck
pnpm --filter @stack88/api lint
pnpm --filter @stack88/api test
pnpm check
```
