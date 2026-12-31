---
title: 'The web feature'
description: 'A notes page in the web app: API calls, a query, ViewModel hooks, thin components and a route.'
section: 'Tutorial'
order: 5
---

The web app builds every product feature in one folder, `src/features/<domain>/`, with one concern
per subfolder. Routes only compose features. This page fills `features/notes/` from the bottom up,
then adds the route and a link in the header.

## The feature folder

```tree
apps/web/src/features/notes/
  api/
    notes.api.ts             one function per endpoint
  model/
    notes.constants.ts       query keys
  queries/
    notes.queries.ts         TanStack Query options
  utils/
    notes-form.utils.ts      field error to message
    notes-errors.utils.ts    request error to message
  hooks/
    useNotes.ts              ViewModel for the list
    useCreateNote.ts         ViewModel for the form
  components/
    NoteForm.tsx             View
    NoteList.tsx             View
    NoteRow.tsx              View
```

Imports across folders use the `$/` alias, never `../`. `model/` and `utils/` may not import
`api/`, `queries/`, `hooks/` or `components/`, and nothing here may import another feature. The
lint and dependency checks enforce all three.

## Calling the API

Each endpoint gets one function that hands the contract to the app's client:

```ts title="apps/web/src/features/notes/api/notes.api.ts"
import { notesContract } from '@stack88/contracts';
import type { CreateNoteInput, Note, NotePage } from '@stack88/schemas';

import { callEndpoint } from '$/lib/api-client';

export function listNotes(signal?: AbortSignal): Promise<NotePage> {
  return callEndpoint(notesContract.list, { signal });
}

export function createNote(body: CreateNoteInput): Promise<Note> {
  return callEndpoint(notesContract.create, { body });
}

export function deleteNote(id: string): Promise<Note> {
  return callEndpoint(notesContract.remove, { params: { id } });
}
```

`callEndpoint` from `$/lib/api-client` already sends the session cookie, the `Accept-Language`
header for the current locale, and in the desktop app a bearer token. It resolves `/v1/notes/:id`
from `params`, parses the response with the contract's schema, and throws an `ApiError` on any
failure.

`listNotes` sends no `query`, so the API answers with the schema's defaults: the first page of 20
notes, newest first. What comes back is a page, `{ items, total, page, pageSize }`, not an array.

### The query

A query key lives in the model, and the query options next to the API they call:

```ts title="apps/web/src/features/notes/model/notes.constants.ts"
export const NOTES_QUERY_KEYS = {
  LIST: ['notes', 'list'] as const,
} as const;
```

```ts title="apps/web/src/features/notes/queries/notes.queries.ts"
import { queryOptions } from '@tanstack/react-query';

import { listNotes } from '$/features/notes/api/notes.api';
import { NOTES_QUERY_KEYS } from '$/features/notes/model/notes.constants';

export const notesQueryOptions = queryOptions({
  queryKey: NOTES_QUERY_KEYS.LIST,
  queryFn: ({ signal }) => listNotes(signal),
});
```

The route's loader and the list's hook both use `notesQueryOptions`, so they share one cache entry.

## Turning errors into copy

Two small pure functions keep translation out of the hooks. The first turns a form field's error
into a message. `zodResolver` sets the error's `type` to the Zod issue code, so a title over the
limit is `too_big`, and an empty one is `too_small`:

```ts title="apps/web/src/features/notes/utils/notes-form.utils.ts"
import type { TFunction } from 'i18next';
import type { FieldError } from 'react-hook-form';

export function noteFieldError(
  t: TFunction<'notes'>,
  error: FieldError | undefined,
  maxLength: number,
): string | undefined {
  if (error === undefined) {
    return undefined;
  }

  return error.type === 'too_big'
    ? t('validation.tooLong', { count: maxLength })
    : t('validation.titleRequired');
}
```

The second turns a failed request into a message. The API writes `ApiError.message` in the
request's language, so it can be shown as it is. Anything else is unexpected:

```ts title="apps/web/src/features/notes/utils/notes-errors.utils.ts"
import type { TFunction } from 'i18next';

import { ApiError } from '@stack88/contracts/client';

export function notesErrorMessage(t: TFunction, error: Error | null): string | null {
  if (error === null) {
    return null;
  }

  return error instanceof ApiError ? error.message : t('errors.unexpected');
}
```

To react to one failure in code, branch on `error.errorCode`, which is stable. Never match on the
message text.

## ViewModel hooks

Components in the web app are thin Views. Each use case gets a ViewModel hook in `hooks/` that owns
the form, the queries and mutations, the toasts and any derived state, and hands the component only
what it renders. One hook per file.

### The form

`useCreateNote` validates with the shared `createNoteSchema`, the same schema the API puts on its
`@Body`:

```ts title="apps/web/src/features/notes/hooks/useCreateNote.ts"
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useFormState } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  createNoteSchema,
  NOTE_BODY_MAX_LENGTH,
  NOTE_TITLE_MAX_LENGTH,
  type CreateNoteInput,
} from '@stack88/schemas';
import { toast } from '@stack88/ui';

import { createNote } from '$/features/notes/api/notes.api';
import { NOTES_QUERY_KEYS } from '$/features/notes/model/notes.constants';
import { notesErrorMessage } from '$/features/notes/utils/notes-errors.utils';
import { noteFieldError } from '$/features/notes/utils/notes-form.utils';

export function useCreateNote() {
  const { t } = useTranslation('notes');
  const { t: tCommon } = useTranslation();
  const queryClient = useQueryClient();
  const form = useForm<CreateNoteInput>({
    resolver: zodResolver(createNoteSchema),
    defaultValues: { title: '', body: '' },
  });
  // A fresh object on every update, so the React Compiler re-reads the errors below.
  const formState = useFormState({ control: form.control });

  const { mutate, isPending, error } = useMutation({
    mutationFn: createNote,
    onSuccess: async () => {
      form.reset(undefined, { keepFieldsRef: true });
      await queryClient.invalidateQueries({ queryKey: NOTES_QUERY_KEYS.LIST });
      toast.success(t('created'));
    },
  });

  return {
    register: form.register,
    onSubmit: form.handleSubmit((input) => mutate(input)),
    fieldErrors: {
      title: noteFieldError(t, form.getFieldState('title', formState).error, NOTE_TITLE_MAX_LENGTH),
      body: noteFieldError(t, form.getFieldState('body', formState).error, NOTE_BODY_MAX_LENGTH),
    },
    isPending,
    errorMessage: notesErrorMessage(tCommon, error),
  };
}
```

The form trims the title before it submits, because the schema does. A title of only spaces never
leaves the browser, and a client that sends one anyway gets a `400` from the API, by the same rule.

### Why `useFormState`

The web app compiles with the React Compiler, which memoizes values by the identity of their
inputs. react-hook-form mutates its `errors` object in place, so a lookup through `form` alone
would be cached and never update. `useFormState` returns a new object on every change; reading the
field state through it keeps the errors live.

The compiler is also why `form.reset` takes `keepFieldsRef`. A plain reset forgets the registered
inputs and expects the next render to call `register` again, which the compiler skips. The form
would look fine, and the second note would fail with "Give the note a title."

### The list

`useNotes` reads the list and owns the delete mutation:

```ts title="apps/web/src/features/notes/hooks/useNotes.ts"
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { toast } from '@stack88/ui';

import { deleteNote } from '$/features/notes/api/notes.api';
import { NOTES_QUERY_KEYS } from '$/features/notes/model/notes.constants';
import { notesQueryOptions } from '$/features/notes/queries/notes.queries';
import { notesErrorMessage } from '$/features/notes/utils/notes-errors.utils';

export function useNotes() {
  const { t } = useTranslation('notes');
  const { t: tCommon } = useTranslation();
  const queryClient = useQueryClient();
  const notesQuery = useQuery(notesQueryOptions);

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: NOTES_QUERY_KEYS.LIST });
      toast.success(t('deleted'));
    },
  });

  return {
    notes: notesQuery.data?.items ?? [],
    total: notesQuery.data?.total ?? 0,
    isPending: notesQuery.isPending,
    isError: notesQuery.error !== null,
    deletingId: deleteMutation.isPending ? deleteMutation.variables : null,
    deleteNote: deleteMutation.mutate,
    actionErrorMessage: notesErrorMessage(tCommon, deleteMutation.error),
  };
}
```

The hook unwraps the page: the list renders `items`, and the count reads `total`, which counts
every note of the user, not only those on the first page.

Both hooks invalidate `NOTES_QUERY_KEYS.LIST` on success, and TanStack Query refetches the list.
The server stays the one source of truth; there is no local copy to keep in sync.

## The components

Components take their data from a hook and render it with `@stack88/ui` primitives. They hold no
state of their own. `NoteList` passes each row only the note and the callback it needs.

```tsx title="apps/web/src/features/notes/components/NoteForm.tsx"
import { useTranslation } from 'react-i18next';

import { Button, Callout, Card, FormField } from '@stack88/ui';

import { useCreateNote } from '$/features/notes/hooks/useCreateNote';

export function NoteForm() {
  const { t } = useTranslation('notes');
  const { register, onSubmit, fieldErrors, isPending, errorMessage } = useCreateNote();

  return (
    <Card padding="none" render={<form noValidate onSubmit={(event) => void onSubmit(event)} />}>
      <div className="flex flex-col gap-4 p-6">
        <FormField {...register('title')} error={fieldErrors.title} label={t('fields.title')} />
        <FormField {...register('body')} error={fieldErrors.body} label={t('fields.body')} />

        {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
      </div>
      <div className="flex justify-end border-t border-line px-6 py-3">
        <Button loading={isPending} type="submit">
          {isPending ? t('form.submitting') : t('form.submit')}
        </Button>
      </div>
    </Card>
  );
}
```

```tsx title="apps/web/src/features/notes/components/NoteList.tsx"
import { useTranslation } from 'react-i18next';

import { Callout, Card, Text } from '@stack88/ui';

import { NoteRow } from '$/features/notes/components/NoteRow';
import { useNotes } from '$/features/notes/hooks/useNotes';
import { LoadingCard } from '$/shared/components/LoadingCard';

export function NoteList() {
  const { t } = useTranslation('notes');
  const vm = useNotes();

  if (vm.isPending) {
    return <LoadingCard />;
  }

  if (vm.isError) {
    return (
      <Card>
        <Callout variant="danger">{t('loadError')}</Callout>
      </Card>
    );
  }

  return (
    <Card padding="none">
      <Text className="border-b border-line px-6 py-3" tone="muted" variant="caption">
        {t('count', { count: vm.total })}
      </Text>
      {vm.actionErrorMessage === null ? null : (
        <div className="px-6 pt-6">
          <Callout variant="danger">{vm.actionErrorMessage}</Callout>
        </div>
      )}
      {vm.notes.length === 0 ? (
        <Text className="p-6" tone="muted">
          {t('empty')}
        </Text>
      ) : (
        <ul className="divide-y divide-line">
          {vm.notes.map((note) => (
            <NoteRow
              isDeleting={vm.deletingId === note.id}
              key={note.id}
              note={note}
              onDelete={vm.deleteNote}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
```

```tsx title="apps/web/src/features/notes/components/NoteRow.tsx"
import { useTranslation } from 'react-i18next';

import type { Note } from '@stack88/schemas';
import { Button, Text } from '@stack88/ui';
import { TrashIcon } from '@stack88/ui/icons';

import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

type Props = {
  note: Note;
  isDeleting: boolean;
  onDelete: (id: string) => void;
};

export function NoteRow({ note, isDeleting, onDelete }: Props) {
  const { t } = useTranslation('notes');
  const locale = useLocale();

  return (
    <li className="flex items-start gap-4 px-6 py-4">
      <div className="min-w-0 flex-1 space-y-1">
        <Text className="truncate" variant="label">
          {note.title}
        </Text>
        {note.body === '' ? null : (
          <Text tone="muted" variant="body">
            {note.body}
          </Text>
        )}
        <Text variant="caption">{formatLongDate(note.createdAt, locale)}</Text>
      </div>
      <Button
        aria-label={t('deleteLabel', { title: note.title })}
        loading={isDeleting}
        onClick={() => onDelete(note.id)}
        size="sm"
        variant="ghost"
      >
        <TrashIcon aria-hidden="true" />
        {t('delete')}
      </Button>
    </li>
  );
}
```

### Details that matter

- **The locale.** `NoteRow` formats the date with `useLocale()`, never `getLocale()`. The React
  Compiler would memoize a `getLocale()` call made during render, and the date would stay in the
  old language after a switch.
- **Right to left.** The layout uses flex, `gap-*` and `px-*`, which need no mirroring. Where a
  side matters, use logical utilities: `ps-*`, `ms-*`, `text-start`, `border-s`. Never `pl-*`,
  `ml-*` or `text-left`.
- **Icons and colours.** `TrashIcon` comes from `@stack88/ui/icons`, never from Phosphor directly.
  Colours are role tokens such as `border-line` and `text-muted`, which follow the theme.
- **Accessible names.** Every delete button reads "Delete", so each gets an `aria-label` naming its
  note.

## The route

A route file is URL structure only: it sets the page title, prefetches data, and composes the
feature's components:

```tsx title="apps/web/src/routes/_app/notes.tsx"
import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { NoteForm } from '$/features/notes/components/NoteForm';
import { NoteList } from '$/features/notes/components/NoteList';
import { notesQueryOptions } from '$/features/notes/queries/notes.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';
import { PageBreadcrumbs } from '$/shared/components/layout/PageBreadcrumbs';
import { PageHeader } from '$/shared/components/layout/PageHeader';

export const Route = createFileRoute('/_app/notes')({
  head: () => pageTitle(i18n.t('title', { ns: 'notes' })),
  loader: ({ context }) => prefetchQueryQuietly(context.queryClient, notesQueryOptions),
  component: NotesPage,
});

function NotesPage() {
  const { t } = useTranslation('notes');

  return (
    <div className="max-w-2xl space-y-8">
      <PageHeader
        breadcrumbs={<PageBreadcrumbs current={t('title')} />}
        description={t('subtitle')}
        title={t('title')}
      />
      <NoteForm />
      <NoteList />
    </div>
  );
}
```

### What the route gets for free

- **Authentication.** Files under `routes/_app/` render inside the `_app` layout, which loads the
  session in `beforeLoad` and redirects to `/sign-in` without one.
- **Prefetching.** `prefetchQueryQuietly` starts the list request while the route loads, through
  `queryClient.query`. It swallows the error on purpose: `NoteList` renders it, with the query's
  retry behaviour.
- **The way back.** `PageBreadcrumbs` starts every trail with Home and ends it with `current`. A page
  nested under another passes the ones between as `BreadcrumbItem` children, each holding a `Link`.
- **The route tree.** `src/routeTree.gen.ts` is generated by the router plugin on every `dev` and
  `build` run. Never edit it; start `pnpm dev`, or run the web build, and the `/notes` route
  appears in it.

### Link it from the header

Add the page to the main navigation, after Home:

```tsx title="apps/web/src/shared/components/layout/HeaderNav.tsx"
import { GearSixIcon, HouseIcon, NoteIcon, PaletteIcon, ShieldCheckIcon } from '@stack88/ui/icons';

// …

<HeaderNavLink exact icon={<HouseIcon aria-hidden="true" />} label={t('home')} to="/" />
<HeaderNavLink
  icon={<NoteIcon aria-hidden="true" />}
  label={t('title', { ns: 'notes' })}
  to="/notes"
/>
```

`to="/notes"` is typed against the generated route tree, so the link fails to compile until the
route exists.

### Try it

```sh
pnpm --filter @stack88/web typecheck
pnpm --filter @stack88/web lint
```

With `pnpm dev` running, sign in at `http://localhost:5174` and open Notes. Add a note with an
empty title to see the form's own message, then one with a real title. Switch the language to
Arabic: the page mirrors, and the count under the form takes the Arabic plural forms.

Next, the same feature on a phone: [the mobile screen](/docs/tutorial/mobile-screen/).
