---
name: db-migration
description: Add or modify Drizzle PostgreSQL tables, relations, and SQL migrations in apps/api, including porting Better Auth schema changes from its generated reference and PGlite e2e verification. Use when changing database tables, columns, indexes, or migrations.
---

# Database Schema & Migration Workflow

`apps/api` uses Drizzle 1.0 RC (`drizzle-orm` + `drizzle-kit`) with PostgreSQL in dev/prod and in-process PGlite in tests.

## 1. Define or update the table

- Put every domain table in `apps/api/src/database/schema/<table>.ts`.
- Reuse `uuidPrimaryKey()` and `...timestamps()` from `./columns.js`.
- Keep `database/` a pure leaf — never import from `api/`, `core/`, or `lib/`.

```ts
import { pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { timestamps, uuidPrimaryKey } from './columns.js';
import { users } from './users.js';

export const posts = pgTable('posts', {
  id: uuidPrimaryKey(),
  authorId: uuid('author_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  ...timestamps(),
});
```

- Re-export the table explicitly from `apps/api/src/database/schema/index.ts` (no `export *`).
- If you need relational queries, add relations in `apps/api/src/database/relations.ts`.

### Better Auth schema changes

Do this after adding or changing a Better Auth plugin or option in
`apps/api/src/lib/better-auth/better-auth.options.ts`, or after upgrading `better-auth`.
`drizzle.config.ts` reads only `src/database/schema/index.ts`, which re-exports the hand-written
`schema/auth.ts` and `schema/users.ts`. The CLI output is a reference to diff against, nothing reads
it, so `db:generate` sees no change until you port it by hand.

1. Write Better Auth's view of the schema (gitignored, never edited, never imported):

   ```bash
   pnpm --filter @stack88/api run auth:generate
   ```

   This writes `apps/api/src/database/schema/.auth.generated.ts` from
   `src/lib/better-auth/better-auth.generator.ts`, a database-less copy of the real options.

2. Diff it against `schema/auth.ts` (sessions, accounts, verifications, two-factor, passkeys) and
   `schema/users.ts` (the plugin columns on `users`, such as `twoFactorEnabled`). Port every new
   table, column and index into those files in the house style, not the generated one:
   - ids are `uuidPrimaryKey()` and `createdAt`/`updatedAt` are `...timestamps()` from
     `./columns.js`;
   - every `timestamp(...)` takes `{ withTimezone: true }`;
   - a `user_id` foreign key is `uuid(...)` with `.references(() => users.id, { onDelete: 'cascade' })`
     and an index named `<table>_user_id_idx`;
   - relations go in the `authRelations` `defineRelationsPart(...)` block at the bottom of
     `schema/auth.ts`, which the output has in the same form. Better Auth joins through them, so a
     missing one breaks its queries.

3. Export a new table explicitly from `schema/index.ts`. Leave `role`, `banned`, `banReason` and
   `banExpires` on `users` alone: the users module owns them, the `admin()` plugin only reads them.

4. Continue with step 2 below. The e2e suite then runs Better Auth against the migrated tables, so
   a column you missed fails `core/auth/auth.e2e.spec.ts`.

## 2. Generate the SQL migration

Never hand-edit files under `apps/api/drizzle/`. Generate a new migration:

```bash
pnpm --filter @stack88/api run db:generate
```

Inspect the generated SQL in `apps/api/drizzle/` to verify constraints, defaults, and non-destructive changes.

## 3. Verify against PGlite (Docker-free)

Every `apps/api` e2e test (`*.e2e.spec.ts`, through `createInMemoryTestApp()`) applies all real migrations from `apps/api/drizzle/` to a fresh PGlite:

```bash
pnpm --filter @stack88/api test
```

## 4. Optional: verify against local Postgres

Only when you need to test Postgres-specific SQL behavior (extensions, locks, existing data):

```bash
pnpm services:up
pnpm --filter @stack88/api run db:migrate
pnpm services:down
```

Always bring Docker back down with `pnpm services:down` when finished.

## 5. Full check

```bash
pnpm check
```
