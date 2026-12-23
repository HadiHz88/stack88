---
title: 'Table and endpoints'
description: 'Store notes per user, generate the migration, and write the service and controller behind the three endpoints.'
section: 'Tutorial'
order: 3
lesson: api-layers
---

The schema says what a note looks like on the wire. This page makes the API store one, per user,
and serve the three endpoints the contract describes. Every file here lives in `apps/api`.

## The table

Rewrite the generated table. A note now has a title, a body that defaults to an empty string, and
the id of the user who owns it:

```ts title="apps/api/src/database/schema/notes.ts"
import { index, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { timestamps, uuidPrimaryKey } from './columns.js';
import { users } from './users.js';

export const notes = pgTable(
  'notes',
  {
    id: uuidPrimaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    body: text('body').notNull().default(''),
    ...timestamps(),
  },
  (table) => [index('notes_user_id_idx').on(table.userId)],
);
```

### Why it looks like this

- `userId` references `users.id` with `onDelete: 'cascade'`, so deleting an account deletes its
  notes. The auth tables in `schema/auth.ts` declare their `userId` the same way.
- Every query filters on `user_id`, so the column gets an index.
- `uuidPrimaryKey()` and `timestamps()` come from `schema/columns.ts`. Postgres generates the id,
  and Drizzle bumps `updated_at` on every update.
- The table lives in `database/schema/`, never in the domain folder: `database/` stays a leaf that
  imports nothing from `api/`.

`relations.ts` builds Drizzle's relations from everything `database/schema/index.ts` exports, so
the new reference needs no extra wiring.

## The migration

Generate a SQL migration from the difference between the schema files and the last snapshot:

```sh
pnpm --filter @stack88/api db:generate --name add_notes
```

drizzle-kit writes a folder named after the time and the name you gave:

```sql title="apps/api/drizzle/20261206123215_add_notes/migration.sql"
CREATE TABLE "notes" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"title" text NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "notes_user_id_idx" ON "notes" ("user_id");--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;
```

Read it, commit it, and never edit it: everything under `apps/api/drizzle/` is generated. To change
the table later, change `notes.ts` and generate another migration. Apply it to your local database:

```sh
pnpm --filter @stack88/api db:migrate
```

The test suite needs no database to be running. It applies every migration in this folder to an
in-memory PGlite on each run, so a migration that does not apply fails `pnpm test`.

## Rows to responses

The row type is inferred from the table, so it already has `userId`, `title` and `body`:

```ts title="apps/api/src/api/notes/notes.types.ts"
import type { notes } from '../../database/schema/notes.js';

export type NoteRow = typeof notes.$inferSelect;
```

Update the mapper. It copies the fields a client may see, leaves `userId` out, and parses the result
with the shared schema:

```ts title="apps/api/src/api/notes/notes.mapper.ts"
import { noteSchema, type Note } from '@stack88/schemas';

import type { NoteRow } from './notes.types.js';

export function toNote(row: NoteRow): Note {
  return noteSchema.parse({
    id: row.id,
    title: row.title,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}
```

A mapper file holds only pure `to<Target>()` functions like this one. Mapping never happens inline
in a service or a controller, so every response the domain sends goes through the same parse.

## The service

The service owns every query. Each method takes the user's id first, so no code path can read or
delete another user's note:

```ts title="apps/api/src/api/notes/notes.service.ts"
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';

import type { CreateNoteInput, Note, NoteListQuery, NotePage } from '@stack88/schemas';

import type { DrizzleDb } from '../../database/database.types.js';
import {
  containsFilter,
  orderBySort,
  pageWindow,
  toPage,
} from '../../database/pagination.utils.js';
import { notes } from '../../database/schema/notes.js';
import { toNote } from './notes.mapper.js';

@Injectable()
export class NotesService {
  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}

  async list(userId: string, query: NoteListQuery): Promise<NotePage> {
    const where = and(eq(notes.userId, userId), containsFilter(notes.title, query.q));
    const sortColumns = { title: notes.title, createdAt: notes.createdAt };
    const { limit, offset } = pageWindow(query);
    const [rows, total] = await Promise.all([
      this.db
        .select()
        .from(notes)
        .where(where)
        .orderBy(...orderBySort(query.sort, sortColumns, notes.id))
        .limit(limit)
        .offset(offset),
      this.db.$count(notes, where),
    ]);

    return toPage(
      rows.map((row) => toNote(row)),
      total,
      query,
    );
  }

  async create(userId: string, input: CreateNoteInput): Promise<Note> {
    const [row] = await this.db
      .insert(notes)
      .values({ userId, ...input })
      .returning();

    if (!row) {
      throw new Error('Insert into notes returned no row.');
    }

    return toNote(row);
  }

  async remove(userId: string, id: string): Promise<Note> {
    const [row] = await this.db
      .delete(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, userId)))
      .returning();

    if (!row) {
      throw new NotFoundException();
    }

    return toNote(row);
  }
}
```

### One page at a time

`list` keeps the paging kit wrote and adds the owner to the filter. `and()` drops the search when
`q` is empty, so the same `where` serves the page and the count. `pageWindow` turns the page into a
`limit` and an `offset`, and `orderBySort` maps the sort key onto the columns in `sortColumns`,
then orders by `notes.id` last, so two notes written in the same instant keep their places from
one page to the next. `toPage` wraps the rows and the total as `{ items, total, page, pageSize }`.
A page past the end is an empty `items` with the real `total`, not a `404`.

To sort by another column, add it to both `NOTE_SORT_FIELDS` and `sortColumns`.

### Not found, not forbidden

`remove` matches on the id and the owner together. Someone else's note and a note that never
existed both delete nothing, and both answer `404`. A `403` would confirm the id exists.

`NotFoundException` carries no message. The global exception filter maps the status to the
`NOT_FOUND` error code and writes the message from the `errors` catalog, in the language of the
request's `Accept-Language`.

### Update the service test

The generated test already fakes the paged select and the count. Give its rows a title, a body and
an owner, pass the user's id, and cover the branch in `remove`:

```ts title="apps/api/src/api/notes/notes.service.spec.ts"
import { NotFoundException } from '@nestjs/common';
import { getDrizzleToken } from '@nestjs/drizzle';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';

import { NotesService } from './notes.service.js';

const userId = '0b8e2f4a-6c1d-4e3b-9a7f-1d2c3b4a5e6f';

const row = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  userId,
  title: 'Groceries',
  body: 'Eggs, flour, milk.',
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T11:30:00.000Z'),
};

async function createService(rows: (typeof row)[]): Promise<NotesService> {
  const select = {
    from() {
      return this;
    },
    where() {
      return this;
    },
    orderBy() {
      return this;
    },
    limit() {
      return this;
    },
    offset: () => Promise.resolve(rows),
  };
  const db = {
    select: () => select,
    $count: () => Promise.resolve(rows.length),
    delete: () => ({ where: () => ({ returning: () => Promise.resolve(rows) }) }),
  };
  const moduleRef = await Test.createTestingModule({
    providers: [NotesService, { provide: getDrizzleToken(), useValue: db }],
  }).compile();

  return moduleRef.get(NotesService);
}

describe('NotesService', () => {
  it('returns a page of rows in the shape of the shared schema', async () => {
    const service = await createService([row]);
    const query = { page: 1, pageSize: 20, sort: '-createdAt' } as const;

    await expect(service.list(userId, query)).resolves.toEqual({
      items: [
        {
          id: row.id,
          title: 'Groceries',
          body: 'Eggs, flour, milk.',
          createdAt: '2026-08-25T10:00:00.000Z',
          updatedAt: '2026-08-25T11:30:00.000Z',
        },
      ],
      total: 1,
      page: 1,
      pageSize: 20,
    });
  });

  it('throws NotFoundException when no note of the user matches', async () => {
    const service = await createService([]);

    await expect(service.remove(userId, row.id)).rejects.toBeInstanceOf(NotFoundException);
  });
});
```

The expected response has no `userId`: the test pins down that the mapper keeps it private. The
real queries run against PGlite in an e2e test, on the
[last page](/docs/tutorial/tests-and-the-gate/).

## The controller

The controller serves each contract, reads the session, and delegates the rest to the service. It
never imports `database/` or `drizzle-orm`; the boundary check fails if it does.

```ts title="apps/api/src/api/notes/notes.controller.ts"
import { Body, Controller, Param, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiNotFoundResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';

import { notesContract } from '@stack88/contracts';
import type { CreateNoteInput, NoteListQuery, NoteParams } from '@stack88/schemas';

import { Session } from '../../core/auth/auth.decorators.js';
import type { AuthSession } from '../../core/auth/auth.types.js';
import { Endpoint } from '../../core/http/endpoint.decorators.js';
import { NotesService } from './notes.service.js';

@Controller()
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'No session cookie, or it has expired.' })
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Endpoint(notesContract.list, {
    summary: 'List your notes',
    response: 'One page of your notes, newest first unless sorted otherwise.',
  })
  list(
    @Session() session: AuthSession,
    @Query({ schema: notesContract.list.query }) query: NoteListQuery,
  ) {
    return this.notesService.list(session.user.id, query);
  }

  @Endpoint(notesContract.create, {
    summary: 'Create a note',
    response: 'The new note.',
  })
  create(
    @Session() session: AuthSession,
    @Body({ schema: notesContract.create.body }) body: CreateNoteInput,
  ) {
    return this.notesService.create(session.user.id, body);
  }

  @Endpoint(notesContract.remove, {
    summary: 'Delete one of your notes',
    response: 'The deleted note.',
  })
  @ApiNotFoundResponse({ description: 'No note of yours has this id.' })
  remove(
    @Session() session: AuthSession,
    @Param({ schema: notesContract.remove.params }) params: NoteParams,
  ) {
    return this.notesService.remove(session.user.id, params.id);
  }
}
```

### The contract is the route

`@Endpoint` takes the method, the path and the version from the contract, so the controller repeats
none of them. That is why `@Controller()` is empty: `/v1/notes` is already in the contract, and a
prefix would be added twice. Lint rejects one.

It also checks what each handler returns. If `list` returned a single note, the API would not
compile. A `POST` is answered with `201` and every other method with `200`, unless the contract sets
a `status`.

### The schema goes on the parameter

`@Body({ schema })`, `@Param({ schema })` and `@Query({ schema })` are Nest 12's own options. The
global validation pipe in `core/pipes` reads the schema to validate the input, and
`@nestjs/swagger` reads the same metadata to document it. There is no hand-written pipe and no DTO
class to keep in step with the schema. A request that fails validation gets a `400` with the
`VALIDATION_FAILED` error code and one translated message per field.

### Authentication is the default

The controller has no auth decorator because it needs none: the global guard rejects any request
without a valid session with a `401`. `@Session()` comes from `core/auth/auth.decorators.ts`,
never from the better-auth SDK directly. A route that should be public takes `@AllowAnonymous()`
from the same file.

## Try it

`NotesModule` is already registered, so restart the API (or let `pnpm dev` reload it) and run the
domain's checks:

```sh
pnpm --filter @stack88/api typecheck
pnpm --filter @stack88/api test
```

The API reference at `http://localhost:3000/docs` now lists the three notes endpoints, with request
and response shapes taken from the shared schemas. Without a session they answer `401`:

```sh
curl -i http://localhost:3000/v1/notes
```

The endpoints are done. Before building a screen on them, give the feature its words:
[Translations](/docs/tutorial/translations/).
