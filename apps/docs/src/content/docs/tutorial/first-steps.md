---
title: 'First steps'
description: 'Build one feature end to end: a notes domain shared by the API, the web app and the mobile app.'
section: 'Tutorial'
order: 1
---

This tutorial builds one small feature through every layer of a stack88 project. Each page is one
step, with the code you end up with. By the last page, a signed-in user can
write notes, list them and delete them, in the web app and the mobile app, in three languages.

## What you will build

A note has a title and an optional body, and belongs to the user who wrote it. The API exposes
three endpoints:

| Method   | Path            | Does                                               |
| -------- | --------------- | -------------------------------------------------- |
| `GET`    | `/v1/notes`     | lists the signed-in user's notes, a page at a time |
| `POST`   | `/v1/notes`     | creates a note from a title and a body             |
| `DELETE` | `/v1/notes/:id` | deletes one of the user's notes by its id          |

One Zod schema describes a note. The API validates requests with it, documents itself with it and
shapes its responses with it. The web app validates its form with the same schema, and both clients
parse every response against it. When the schema changes, every app that disagrees stops
compiling.

### The steps

1. **First steps.** Generate the domain and read what the generator wrote. This page.
2. **[Schema and contract](/docs/tutorial/schema-and-contract/).** Give a note its real shape and
   describe the three endpoints.
3. **[Table and endpoints](/docs/tutorial/table-and-endpoints/).** Store notes per user, migrate the
   database, and write the service and the controller.
4. **[Translations](/docs/tutorial/translations/).** Add the feature's copy in English, French and
   Arabic.
5. **[The web feature](/docs/tutorial/web-feature/).** A page with a form and a list, built from
   ViewModel hooks.
6. **[The mobile screen](/docs/tutorial/mobile-screen/).** The same feature in the Expo app.
7. **[Tests and the gate](/docs/tutorial/tests-and-the-gate/).** Prove it end to end and pass
   `pnpm check`.

If your project has no mobile app, skip step 6. Everything else stands on its own.

## The finished shape

These are the files the tutorial creates. It also edits a handful of existing ones, named on the
page that changes them.

```tree
packages/
  schemas/src/
    note.constants.ts
    note.schema.ts
    note.schema.spec.ts
    note.types.ts
  contracts/src/
    notes.contract.ts
  i18n/locales/
    en/notes.json
    fr/notes.json
    ar/notes.json
apps/
  api/
    drizzle/
      <timestamp>_add_notes/    generated
    src/
      database/schema/
        notes.ts
      api/notes/
        notes.module.ts
        notes.controller.ts
        notes.service.ts
        notes.types.ts
        notes.mapper.ts
        notes.mapper.spec.ts
  web/src/
    features/notes/
      api/
        notes.api.ts
      queries/
        notes.queries.ts
      model/
        notes.constants.ts
      utils/
        notes-form.utils.ts
      hooks/
        useNotes.ts
        useCreateNote.ts
      components/
        NoteForm.tsx
        NoteForm.spec.tsx
        NoteList.tsx
        NoteRow.tsx
    routes/_app/
      notes.tsx
  mobile/src/features/notes/
    api/
      notes.api.ts
    utils/
      notes-validation.utils.ts
      notes-validation.utils.spec.ts
    hooks/
      useNotes.ts
      useCreateNote.ts
    components/
      NoteForm.tsx
      NoteRow.tsx
    screens/
      NotesScreen.tsx
      notes-screen.styles.ts
```

## Before you start

You need a project created and running as described in
[Getting started](/docs/getting-started/): dependencies installed, `.env` files written, Postgres
and Redis up with `pnpm services:up`, and the baseline migration applied.

The commands and imports below use the template's own npm scope, `@stack88`. The scaffolder renames
it to yours, so in a project named `my-app` read `@my-app/schemas` for `@stack88/schemas`, and so
on.

Skim [Project layout](/docs/project-layout/) first if you have not. The checks enforce where each
file goes, and this tutorial follows those rules without restating them all.

## Generate the domain

Start from the generator rather than an empty folder. It writes the schema, the contract and the
Nest module together, and registers each where it needs to be imported:

```sh
pnpm kit generate api-domain notes --table
```

`notes` is the plural, kebab-case name of the domain. The entity is its singular, `note`, which kit
derives on its own. `--table` adds a Drizzle table and a service that reads it. With `--owned`, kit
would also write the owner and the other endpoints; this tutorial adds them by hand, so you see what
each layer does. kit prints what it did:

```text
Files:
  create packages/schemas/src/note.constants.ts
  create packages/schemas/src/note.schema.ts
  create packages/schemas/src/note.schema.spec.ts
  create packages/schemas/src/note.types.ts
  create packages/contracts/src/notes.contract.ts
  create apps/api/src/api/notes/notes.module.ts
  create apps/api/src/api/notes/notes.controller.ts
  create apps/api/src/api/notes/notes.service.ts
  create apps/api/src/api/notes/notes.types.ts
  create apps/api/src/api/notes/notes.mapper.ts
  create apps/api/src/api/notes/notes.mapper.spec.ts
  create apps/api/src/database/schema/notes.ts
  update packages/schemas/src/index.ts
  update packages/contracts/src/index.ts
  update apps/api/src/database/schema/index.ts
  update apps/api/src/app.module.ts

Done. Next:
  pnpm --filter @stack88/schemas --filter @stack88/contracts build
  pnpm --filter @stack88/api db:generate
  pnpm check
```

Run the first of those next steps now. The apps read the shared packages from their `dist/`
folders, so a schema is invisible to them until it is built:

```sh
pnpm --filter @stack88/schemas --filter @stack88/contracts build
```

Hold off on `db:generate`. The table changes two pages from now, and generating a migration now
would only leave one to throw away.

## What kit wrote

Every file has one role, named in its suffix. Here is what each one is for, and what the next pages
change.

### The shared schema

`note.schema.ts` holds the Zod schema of a note as the API returns it, plus the query and the
response of a paged list of notes:

```ts title="packages/schemas/src/note.schema.ts"
import { z } from 'zod';

import {
  NOTE_DEFAULT_SORT,
  NOTE_NAME_MAX_LENGTH,
  NOTE_NAME_MIN_LENGTH,
  NOTE_SORT_FIELDS,
} from './note.constants.js';
import { pageQuerySchema, pageSchema, sortSchema } from './page.schema.js';

export const noteSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(NOTE_NAME_MIN_LENGTH).max(NOTE_NAME_MAX_LENGTH),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const noteListQuerySchema = pageQuerySchema.extend({
  sort: sortSchema(NOTE_SORT_FIELDS).default(NOTE_DEFAULT_SORT),
});

export const notePageSchema = pageSchema(noteSchema);
```

The bounds live in `note.constants.ts`, so a form and the API reject the same input for the same
reason. So do the fields a list may be sorted by, `NOTE_SORT_FIELDS`, and the default order,
newest first.

Every list in the API is paged the same way. `pageQuerySchema` reads `?page=&pageSize=&q=` from the
query string, with pages from 1 and 20 notes to a page by default, and `sortSchema` adds a `sort`
that accepts each field, or the field with a `-` in front for descending order. `pageSchema` wraps
the answer as `{ items, total, page, pageSize }`. A sort key outside the list is a `400`, so
nothing reaches SQL unchecked.

`note.types.ts` infers the `Note`, `NoteListQuery` and `NotePage` types from the schemas, and
`note.schema.spec.ts` tests them. kit exports all of them from `packages/schemas/src/index.ts`, by
name.

Every generated entity starts with a `name`. A note wants a `title` and a `body` instead; the
[next page](/docs/tutorial/schema-and-contract/) makes that change.

### The contract

`notes.contract.ts` pairs a method and a path with the schemas of the query and the response:

```ts title="packages/contracts/src/notes.contract.ts"
import { noteListQuerySchema, notePageSchema } from '@stack88/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const notesContract = {
  list: defineEndpoint({
    method: 'GET',
    path: '/v1/notes',
    query: noteListQuerySchema,
    response: notePageSchema,
  }),
} as const;
```

The API controller reads its schemas from here, and so do the web and mobile clients. See
[Shared contracts](/docs/contracts/) for how one descriptor serves all three.

### The table

`apps/api/src/database/schema/notes.ts` declares the `notes` table with the shared column helpers:

```ts title="apps/api/src/database/schema/notes.ts"
import { pgTable, text } from 'drizzle-orm/pg-core';

import { timestamps, uuidPrimaryKey } from './columns.js';

export const notes = pgTable('notes', {
  id: uuidPrimaryKey(),
  name: text('name').notNull(),
  ...timestamps(),
});
```

kit re-exports it from `database/schema/index.ts`, which is where Drizzle and the migration
generator look for tables.

### The Nest module

`apps/api/src/api/notes/` is the domain folder, one file per responsibility:

- `notes.module.ts` binds the controller and the service. kit adds `NotesModule` to the imports of
  `app.module.ts`.
- `notes.controller.ts` serves the contract's `GET /v1/notes` with `@Endpoint`, which also documents
  its response, and validates the query with the contract's query schema.
- `notes.service.ts` reads one page of the table through the injected Drizzle client, with the
  helpers in `database/pagination.utils.ts`: the window, the order, the search and the envelope.
- `notes.types.ts` infers the `NoteRow` type from the table.
- `notes.mapper.ts` holds `toNote()`, which turns a row into a response through `noteSchema.parse`,
  so the API can never send a shape the clients would reject.
- `notes.mapper.spec.ts` tests `toNote()`. The queries are tested against a real database, on the
  [last page](/docs/tutorial/tests-and-the-gate/).

The generated controller lists every note in the table, whoever wrote it. That is a fine skeleton
and the wrong behaviour for notes: the
[third page](/docs/tutorial/table-and-endpoints/) scopes every query to the signed-in user.

The generated code already passes the checks. From here on you change it by hand, starting with the
part every app shares: [the schema and the contract](/docs/tutorial/schema-and-contract/).
