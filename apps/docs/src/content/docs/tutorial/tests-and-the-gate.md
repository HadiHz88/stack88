---
title: 'Tests and the gate'
description: 'Prove the feature end to end without Docker, test the web form and the mobile copy, and pass pnpm check.'
section: 'Tutorial'
order: 7
lesson: tests
---

The schema test and the mapper test from earlier pages cover the pieces. This page covers the
seams between them: the real HTTP stack over a real database, the web form, and the mobile copy.
Then it runs the gate that decides when the feature is ready to commit.

Every test that `pnpm test` runs works without Docker or a network. Tests sit beside the file they
test, named `*.spec.ts` or `*.spec.tsx`.

## The API, end to end

An API e2e test, in NestJS's sense, boots the whole `AppModule` and talks to it over HTTP. Here it is
named `*.e2e.spec.ts` and sits in the folder of the domain it covers. `createInMemoryTestApp()` from
`apps/api/src/test/` builds the app against an in-memory PGlite database with every migration
applied, and requests go through `NodeAdapter.inject()`. No port opens and no container starts, yet
each request passes through the real guards, pipes, filters and SQL.

Add a file that walks through the feature as a client would:

```ts title="apps/api/src/api/notes/notes.e2e.spec.ts"
import { beforeAll, describe, expect, it } from 'vitest';

import { ERROR_CODES, notePageSchema, noteSchema } from '@stack88/schemas';

import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { signUp } from '../../test/test-auth.utils.js';
import { WEB_JSON_HEADERS } from '../../test/test.constants.js';

describe('Notes (e2e)', () => {
  let api: TestApp;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    return api.close;
  });

  it('creates, lists and deletes the session user notes', async () => {
    const anonymous = await api.adapter.inject({ method: 'GET', url: '/v1/notes' });
    expect(anonymous.statusCode).toBe(401);

    const cookie = await signUp(api.adapter, {
      name: 'Grace Hopper',
      email: 'grace@example.com',
      password: 'super-secure-password',
    });
    const headers = { ...WEB_JSON_HEADERS, cookie };

    const invalid = await api.adapter.inject({
      method: 'POST',
      url: '/v1/notes',
      headers,
      payload: JSON.stringify({ title: '   ', body: '' }),
    });
    expect(invalid.statusCode).toBe(400);
    expect(invalid.json()).toMatchObject({ errorCode: ERROR_CODES.VALIDATION_FAILED });

    const created = await api.adapter.inject({
      method: 'POST',
      url: '/v1/notes',
      headers,
      payload: JSON.stringify({ title: 'Groceries', body: 'Eggs, flour, milk.' }),
    });
    expect(created.statusCode).toBe(201);
    const note = noteSchema.parse(created.json());

    const list = await api.adapter.inject({ method: 'GET', url: '/v1/notes', headers: { cookie } });
    expect(notePageSchema.parse(list.json())).toMatchObject({ items: [note], total: 1 });

    const removed = await api.adapter.inject({
      method: 'DELETE',
      url: `/v1/notes/${note.id}`,
      headers,
    });
    expect(removed.statusCode).toBe(200);

    const again = await api.adapter.inject({
      method: 'DELETE',
      url: `/v1/notes/${note.id}`,
      headers,
    });
    expect(again.statusCode).toBe(404);

    const malformed = await api.adapter.inject({ method: 'DELETE', url: '/v1/notes/abc', headers });
    expect(malformed.statusCode).toBe(400);
    expect(malformed.json()).toMatchObject({ errorCode: ERROR_CODES.VALIDATION_FAILED });
  });
});
```

Each e2e file gets its own app and database, so a test signs up the users it needs rather than
relying on one an earlier test created. Returning `api.close` from `beforeAll` shuts the app and the
database down after the file, and only if they started.

### What it proves

- **Authentication.** Without a session, the endpoint answers `401`.
- **Validation.** A title of spaces fails `createNoteSchema` in the global pipe and comes back as
  `VALIDATION_FAILED`, before the service runs.
- **The migration.** The insert and the select run real SQL against the table the migration
  created. A migration that does not apply fails every e2e file.
- **The contract.** Each response parses with the shared schema, exactly as a client would parse
  it.
- **Ownership and ids.** Deleting a note twice answers `404` the second time, and a malformed id
  is rejected as a validation error rather than reaching the database.

Write requests carry an `origin` header, as a browser's would. The API refuses writes from
untrusted origins, and `http://localhost:5174`, the origin in `WEB_JSON_HEADERS`, is one the tests
trust.

```sh
pnpm --filter @stack88/api test
```

## The web form

Component tests render the real component with the real i18n instance and the real schema, and
mock only the network. Mock the feature's `api/` module, never `fetch`, so the test reads like the
feature:

```tsx title="apps/web/src/features/notes/components/NoteForm.spec.tsx"
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NOTE_TITLE_MAX_LENGTH, type CreateNoteInput, type Note } from '@stack88/schemas';
import { toast } from '@stack88/ui';

import { i18n } from '$/lib/i18n/i18n';

import { NoteForm } from './NoteForm';

const createNoteMock = vi.fn<(input: CreateNoteInput) => Promise<Note>>();

vi.mock('$/features/notes/api/notes.api', () => ({
  createNote: (input: CreateNoteInput) => createNoteMock(input),
}));

function renderForm() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });

  return render(
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <NoteForm />
      </I18nextProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  createNoteMock.mockReset();
  createNoteMock.mockImplementation((input) =>
    Promise.resolve({
      id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
      ...input,
      createdAt: '2026-08-25T10:00:00.000Z',
      updatedAt: '2026-08-25T10:00:00.000Z',
    }),
  );
  vi.spyOn(toast, 'success').mockReturnValue('toast');
});

describe('NoteForm', () => {
  it('asks for a title before it calls the API', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Add note' }));

    expect(await screen.findByText('Give the note a title.')).toBeInTheDocument();
    expect(createNoteMock).not.toHaveBeenCalled();
  });

  it('names the limit when the title is too long', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Title'), 'a'.repeat(NOTE_TITLE_MAX_LENGTH + 1));
    await user.click(screen.getByRole('button', { name: 'Add note' }));

    expect(
      await screen.findByText(`Use at most ${NOTE_TITLE_MAX_LENGTH} characters.`),
    ).toBeInTheDocument();
  });

  it('sends the trimmed title and confirms with a toast', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Title'), '  Groceries  ');
    await user.type(screen.getByLabelText('Note'), 'Eggs, flour, milk.');
    await user.click(screen.getByRole('button', { name: 'Add note' }));

    expect(createNoteMock).toHaveBeenCalledWith({ title: 'Groceries', body: 'Eggs, flour, milk.' });
    await vi.waitFor(() => expect(toast.success).toHaveBeenCalledWith('Note added.'));
  });
});
```

The queries in these tests are the ones a person uses: a button by its accessible name, a field by
its label. The second test reads the limit from the same constant the schema uses, so raising the
limit does not break it.

```sh
pnpm --filter @stack88/web test
```

## The mobile copy

The mobile validation helper is a pure function, so its test needs no renderer. It checks the
English message and the Arabic plural form for the title limit:

```ts title="apps/mobile/src/features/notes/utils/notes-validation.utils.spec.ts"
import { describe, expect, it } from 'vitest';

import { createNoteSchema, NOTE_TITLE_MAX_LENGTH } from '@stack88/schemas';

import { i18n } from '@/lib/i18n/i18n';

import { noteValidationMessage } from './notes-validation.utils';

function messageFor(input: unknown, locale = 'en'): string | undefined {
  const parsed = createNoteSchema.safeParse(input);
  return parsed.success
    ? undefined
    : noteValidationMessage(i18n.getFixedT(locale, 'notes'), parsed.error);
}

describe('noteValidationMessage', () => {
  it('asks for a title when it is blank', () => {
    expect(messageFor({ title: ' ', body: '' })).toBe('Give the note a title.');
  });

  it('names the limit in the locale plural form', () => {
    const title = 'a'.repeat(NOTE_TITLE_MAX_LENGTH + 1);

    expect(messageFor({ title, body: '' })).toBe('Use at most 120 characters.');
    expect(messageFor({ title, body: '' }, 'ar')).toBe('استخدم 120 حرفًا على الأكثر.');
  });
});
```

120 is in Arabic's `many` category, so the test expects `tooLong_many`. A test written from
intuition would likely expect the `other` form and fail; the catalog test and this one together
keep the plural forms honest.

```sh
pnpm --filter @stack88/mobile test
```

## Run the gate

`pnpm check` runs seven steps across every workspace: formatting, lint, build, typecheck, tests,
unused code and import boundaries. CI runs the same seven on every pull request.

```sh
pnpm check
```

### What each step catches here

| Step           | A mistake in this tutorial it would catch                                     |
| -------------- | ----------------------------------------------------------------------------- |
| `format:check` | imports in the wrong group, or a line past 100 columns                        |
| `lint`         | a `../` import, a nested ternary, a function over 60 lines                    |
| `build`        | the web bundle, which regenerates `routeTree.gen.ts` and needs `VITE_API_URL` |
| `typecheck`    | a call to `notesContract.create` without a `body`, or a mistyped i18n key     |
| `test`         | a migration that does not apply, or an Arabic plural form left out            |
| `knip`         | a file or an export nobody imports, such as a hook left behind by a refactor  |
| `depcruise`    | a controller that imports `drizzle-orm`, or `features/notes` importing `auth` |

While you work, filter to one workspace; run the whole gate once, before you commit. See
[The quality gate](/docs/quality-gate/) for each step in full.

## Where to go next

You have built a domain through every layer, and each layer has its own test. Some ways to extend
it, each a small step on the same pattern:

- **Edit a note.** Add `updateNoteSchema = createNoteSchema.partial()` and a `PATCH /v1/notes/:id`
  descriptor, then follow the same path: service, controller, a mutation hook, a dialog.
- **Page through the list.** The endpoint already takes `?page=&pageSize=&sort=&q=`. Pass a
  `query` from `listNotes`, and render the list with `@stack88/table`, which keeps server-side
  pages, sorting and search in the URL, as the users admin page does.
- **Another domain.** Run `pnpm kit generate api-domain` again. With `--owned`, kit can write the
  [web pages](/docs/generators/#the-web-pages) too.
- **Two domains that share a relation.** [Anatomy of a feature](/docs/feature-anatomy/) reads a
  larger finished feature: posts filed under categories, with drafts, filters and permissions.

The guides cover each part in more depth: [Shared contracts](/docs/contracts/),
[Code generators](/docs/generators/), [Internationalization](/docs/internationalization/) and
[Project layout](/docs/project-layout/).
