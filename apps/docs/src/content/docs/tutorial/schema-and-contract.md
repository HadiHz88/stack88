---
title: 'Schema and contract'
description: 'Give a note its real shape in packages/schemas, and describe the three endpoints in packages/contracts.'
section: 'Tutorial'
order: 2
---

The schema is the one place a note is defined. Change it here and the API, the web app and the
mobile app all follow, or fail to compile until they do. Start every feature in this package.

## The bounds

A note has a title of one to 120 characters and a body of up to 2,000. Replace the generated name
bounds, and sort the list by `title` where kit wrote `name`:

```ts title="packages/schemas/src/note.constants.ts"
export const NOTE_TITLE_MIN_LENGTH = 1;
export const NOTE_TITLE_MAX_LENGTH = 120;
export const NOTE_BODY_MAX_LENGTH = 2000;
export const NOTE_SORT_FIELDS = ['title', 'createdAt'] as const;
export const NOTE_DEFAULT_SORT = '-createdAt';
```

Constants files hold `UPPER_SNAKE_CASE` values and nothing else. The schema imports them, and so
can a client that needs to name a limit in an error message, as the web form does later.

## The schemas

Rewrite `note.schema.ts` with the new fields and two more schemas:

```ts title="packages/schemas/src/note.schema.ts"
import { z } from 'zod';

import {
  NOTE_BODY_MAX_LENGTH,
  NOTE_DEFAULT_SORT,
  NOTE_SORT_FIELDS,
  NOTE_TITLE_MAX_LENGTH,
  NOTE_TITLE_MIN_LENGTH,
} from './note.constants.js';
import { pageQuerySchema, pageSchema, sortSchema } from './page.schema.js';

export const noteSchema = z.object({
  id: z.uuid(),
  title: z.string().trim().min(NOTE_TITLE_MIN_LENGTH).max(NOTE_TITLE_MAX_LENGTH),
  body: z.string().max(NOTE_BODY_MAX_LENGTH),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const noteListQuerySchema = pageQuerySchema.extend({
  sort: sortSchema(NOTE_SORT_FIELDS).default(NOTE_DEFAULT_SORT),
});

export const notePageSchema = pageSchema(noteSchema);

export const createNoteSchema = noteSchema.pick({ title: true, body: true });

export const noteParamsSchema = z.object({ id: z.uuid() });
```

### One schema, three shapes

`noteSchema` is a note as the API sends it. `createNoteSchema` is what a client may send to create
one. It is picked from `noteSchema` rather than written again, so the title's rules exist once. A
Zod object strips keys it does not know, so a client that sends an `id` or a `createdAt` has them
dropped before the service sees the input.

`noteParamsSchema` validates the `:id` in `DELETE /v1/notes/:id`. A malformed id is rejected with
a `400` before any query runs.

`noteListQuerySchema` and `notePageSchema` are kit's, unchanged: the list now sorts on `title` or
`createdAt` because the constants say so, and `notePageSchema` follows `noteSchema` wherever it
goes.

`.trim()` runs before `.min()`, so a title of only spaces counts as empty. Because the web form
validates with the same schema, it trims too, and sends what the API stores.

### Zod 4 only

The repository uses Zod 4's top-level helpers: `z.uuid()`, `z.email()`, `z.url()`,
`z.iso.datetime()`, never `z.string().email()`. Custom messages take `{ error: '…' }`. These
schemas carry no messages of their own: the API translates each issue from its code (see
[Translations](/docs/tutorial/translations/)), and the clients do the same with their own copy.

## The types

Types are inferred, never written by hand, and the file imports nothing at runtime:

```ts title="packages/schemas/src/note.types.ts"
import type { z } from 'zod';

import type {
  createNoteSchema,
  noteListQuerySchema,
  notePageSchema,
  noteParamsSchema,
  noteSchema,
} from './note.schema.js';

export type Note = z.infer<typeof noteSchema>;

export type NoteListQuery = z.infer<typeof noteListQuerySchema>;

export type NotePage = z.infer<typeof notePageSchema>;

export type CreateNoteInput = z.infer<typeof createNoteSchema>;

export type NoteParams = z.infer<typeof noteParamsSchema>;
```

### Export them by name

The package entry point lists every export explicitly; there is no `export *` anywhere in the
repository. Replace the three lines kit added:

```ts title="packages/schemas/src/index.ts"
export {
  NOTE_BODY_MAX_LENGTH,
  NOTE_DEFAULT_SORT,
  NOTE_SORT_FIELDS,
  NOTE_TITLE_MAX_LENGTH,
  NOTE_TITLE_MIN_LENGTH,
} from './note.constants.js';
export {
  createNoteSchema,
  noteListQuerySchema,
  notePageSchema,
  noteParamsSchema,
  noteSchema,
} from './note.schema.js';
export type { CreateNoteInput, Note, NoteListQuery, NotePage, NoteParams } from './note.types.js';
```

The two sort constants stay exported, as kit left them, for a client that sorts the list, such as
a table that names its sortable columns.

## Test the schema

The generated test still checks a `name`. Rewrite it for the new fields, and test the rules that
matter to the feature, not Zod itself:

```ts title="packages/schemas/src/note.schema.spec.ts"
import { describe, expect, it } from 'vitest';

import { NOTE_TITLE_MAX_LENGTH } from './note.constants.js';
import {
  createNoteSchema,
  noteListQuerySchema,
  notePageSchema,
  noteSchema,
} from './note.schema.js';
import { PAGE_SIZE_DEFAULT } from './page.constants.js';

const validNote = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  title: 'Groceries',
  body: 'Eggs, flour, milk.',
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T10:00:00.000Z',
};

describe('noteSchema', () => {
  it('accepts a well-formed note', () => {
    expect(noteSchema.parse(validNote)).toEqual(validNote);
  });

  it('rejects a non-uuid id', () => {
    expect(() => noteSchema.parse({ ...validNote, id: 'note_1' })).toThrow();
  });
});

describe('createNoteSchema', () => {
  it('trims the title and accepts an empty body', () => {
    expect(createNoteSchema.parse({ title: '  Groceries ', body: '' })).toEqual({
      title: 'Groceries',
      body: '',
    });
  });

  it('rejects a blank title', () => {
    expect(createNoteSchema.safeParse({ title: '   ', body: '' }).success).toBe(false);
  });

  it('rejects a title over the limit', () => {
    const title = 'a'.repeat(NOTE_TITLE_MAX_LENGTH + 1);
    expect(createNoteSchema.safeParse({ title, body: '' }).success).toBe(false);
  });

  it('drops fields the client may not set', () => {
    expect(createNoteSchema.parse({ ...validNote })).toEqual({
      title: validNote.title,
      body: validNote.body,
    });
  });
});

describe('noteListQuerySchema', () => {
  it('defaults to the first page, newest first', () => {
    expect(noteListQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: PAGE_SIZE_DEFAULT,
      sort: '-createdAt',
    });
  });

  it('sorts by title, but not by a field outside the list', () => {
    expect(noteListQuerySchema.parse({ sort: '-title' }).sort).toBe('-title');
    expect(() => noteListQuerySchema.parse({ sort: 'name' })).toThrow();
  });
});

describe('notePageSchema', () => {
  it('accepts an empty page', () => {
    const empty = { items: [], total: 0, page: 1, pageSize: PAGE_SIZE_DEFAULT };

    expect(notePageSchema.parse(empty)).toEqual(empty);
  });
});
```

```sh
pnpm --filter @stack88/schemas test
```

## The contract

Add the two new endpoints next to `list`. A descriptor names its method and path, the schemas of
its inputs, and the schema of its response:

```ts title="packages/contracts/src/notes.contract.ts"
import {
  createNoteSchema,
  noteListQuerySchema,
  notePageSchema,
  noteParamsSchema,
  noteSchema,
} from '@stack88/schemas';

import { defineEndpoint } from './endpoint.factory.js';

export const notesContract = {
  list: defineEndpoint({
    method: 'GET',
    path: '/v1/notes',
    query: noteListQuerySchema,
    response: notePageSchema,
  }),
  create: defineEndpoint({
    method: 'POST',
    path: '/v1/notes',
    body: createNoteSchema,
    response: noteSchema,
  }),
  remove: defineEndpoint({
    method: 'DELETE',
    path: '/v1/notes/:id',
    params: noteParamsSchema,
    response: noteSchema,
  }),
} as const;
```

### What the client gets from it

The shared client in `@stack88/contracts/client` reads the descriptor to type each call. For
`create`, `body` is required and typed as `CreateNoteInput`. For `remove`, `params` is required and
`:id` is filled from it. A call that omits either does not compile, and every response is parsed
against its schema before the caller sees it. For `list`, `query` may be left out, and the API
falls back to the schema's defaults.

`remove` answers with the deleted note rather than an empty `204`. Every endpoint then has a
response schema to parse, and a client can name what it deleted.

`packages/contracts/src/index.ts` already exports `notesContract`; kit added that line.

## Rebuild

```sh
pnpm --filter @stack88/schemas --filter @stack88/contracts build
```

If `pnpm dev` is running, it watches both packages and rebuilds them for you.

Now run `pnpm --filter @stack88/api test`. The generated service test fails: `toNote()` in
`notes.mapper.ts` still maps a row with a `name` into `noteSchema.parse`, which now wants a `title`
and a `body`. The API refuses to send a shape its clients would reject, and
[the next page](/docs/tutorial/table-and-endpoints/) brings it in line.
