---
name: db-migration
description: Add or modify Drizzle PostgreSQL tables, relations, and SQL migrations in apps/api, including Better Auth schema regeneration and PGlite e2e verification. Use when changing database tables, columns, indexes, or migrations.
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

### Better Auth schema changes only

If you added/changed a Better Auth plugin in `apps/api/src/lib/better-auth/`, regenerate the generated schema first (never hand-edit `.auth.generated.ts`):

```bash
pnpm --filter @stack88/api run auth:generate
```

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
