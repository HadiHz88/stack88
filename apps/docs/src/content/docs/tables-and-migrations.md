---
title: 'Tables and migrations'
description: 'Describe a table in TypeScript, generate the SQL, and change it later without losing data.'
section: 'Database'
order: 1
---

The database is Postgres, and [Drizzle](https://orm.drizzle.team) describes it in TypeScript. You
change the description, and `drizzle-kit` writes the SQL that brings a database up to date. The row
types come from the same description, so a query that misses a column does not compile.

## Add a table

Each table has a file in `database/schema/`, whichever domain uses it:

```ts title="apps/api/src/database/schema/projects.ts"
import { index, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { timestamps, uuidPrimaryKey } from './columns.js';
import { users } from './users.js';

export const projects = pgTable(
  'projects',
  {
    id: uuidPrimaryKey(),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    ...timestamps(),
  },
  (table) => [index('projects_owner_id_idx').on(table.ownerId)],
);
```

Export it by name from `schema/index.ts`, because `drizzle-kit` reads that file and nothing else.
[The generator](/docs/generators/) does both when you pass `--table`.

- **`uuidPrimaryKey()` and `timestamps()`** give every table the same id, `created_at` and
  `updated_at`.
- **Each foreign key says what deletion does.** `cascade` removes the row with its owner, `set null`
  keeps it. Deciding now is easier than after someone deletes an account.
- **A column you filter or join on gets an index.** Postgres does not add one for a foreign key.
- **Dates use `withTimezone: true`**, so a server in another time zone reads the same moment.

## Generate the migration

```sh
pnpm --filter @my-app/api db:generate --name add_projects
```

This writes a folder in `apps/api/drizzle/` with the SQL and a snapshot of the schema. Open the SQL,
check that it does what you meant, and commit it with the code that needs it. Then apply it to your
local database:

```sh
pnpm --filter @my-app/api db:migrate
```

Never edit a migration that has been applied anywhere. A database records which ones it has run, and
will not run a changed one again. Correct the table and generate another.

## Read the SQL before you commit

`drizzle-kit` compares two descriptions. It cannot know what your data means, so some changes need
your attention:

| Change                    | What to look for                                                                  |
| ------------------------- | --------------------------------------------------------------------------------- |
| a renamed column or table | a `DROP` followed by a new column, which loses the data. Answer "rename" if asked |
| a new required column     | it fails on a table with rows unless it has a default                             |
| a new unique rule         | it fails if two rows already share a value                                        |
| a narrower type           | existing values that do not fit                                                   |
| a dropped column          | whether the version running now still reads it                                    |

The tests apply every migration to an empty database, so they catch SQL that does not run. They
cannot catch SQL that fails on your data. Try a risky migration on a copy of the real database
first.

## Change a column that is in use

During a deploy the old version of the API runs against the new tables for a while. To replace a
column without breaking it, take three deploys:

1. **Add** the new column, optional, and write to both.
2. **Fill** the old rows, then read from the new column only.
3. **Remove** the old column.

For a project nobody uses yet, one migration is enough.

## Apply them in production

The API does not touch the tables when it starts. A separate command applies the migrations once per
deploy, before the new version takes traffic. [Deploying](/docs/deploying/#4-apply-the-migrations)
has the command.

## Look inside

```sh
pnpm --filter @my-app/api db:studio
```

This opens Drizzle Studio, a page to browse and edit the rows of the database in `apps/api/.env`. To
start again with an empty one, see [Docker](/docs/docker/).

## Tables that belong to sign-in

`schema/auth.ts` holds the sessions, passkeys and other tables better-auth needs. They are in the
house style and written by hand, so an upgrade or a new better-auth plugin may need columns there.
`pnpm --filter @my-app/api auth:generate` writes what better-auth expects to a file you can compare
with. The `db-migration` [skill](/docs/agent-skills/) walks an agent through it.
