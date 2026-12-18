---
title: 'The mobile screen'
description: 'The same notes feature in the Expo app, on the same contract and schema, with the session cookie from Better Auth.'
section: 'Tutorial'
order: 6
---

The mobile app follows the web app's layout, `src/features/<domain>/`, with `screens/` in place of
routes and the `@/` alias in place of `$/`. It calls the same contract and validates with the same
schema. What differs is the plumbing: the session lives in SecureStore, and the app has no query
library, so the hooks hold their own state.

## The feature folder

```tree
apps/mobile/src/features/notes/
  api/
    notes.api.ts                 one function per endpoint
  utils/
    notes-validation.utils.ts    Zod issue to message
  hooks/
    useNotes.ts                  the list and deletes
    useCreateNote.ts             the draft and saving
  components/
    NoteForm.tsx                 the two inputs and the button
    NoteRow.tsx                  one note
  screens/
    NotesScreen.tsx              the screen
    notes-screen.styles.ts       `StyleSheet.create(...)`
```

The boundaries are the web app's: no `../` imports, no imports from another feature, and `utils/`
never imports `api/`, `hooks/`, `components/` or `screens/`.

## Calling the API

The browser sends the session cookie on its own; a native app does not. Better Auth's Expo client
keeps the session in SecureStore, and `authClient.getCookie()` reads it back as a `Cookie` header
for each call:

```ts title="apps/mobile/src/features/notes/api/notes.api.ts"
import { notesContract } from '@stack88/contracts';
import type { CreateNoteInput, Note, NotePage } from '@stack88/schemas';

import { callEndpoint } from '@/lib/api-client';
import { authClient } from '@/lib/auth-client';

export async function listNotes(signal?: AbortSignal): Promise<NotePage> {
  const cookie = await authClient.getCookie();
  return callEndpoint(notesContract.list, { cookie, signal });
}

export async function createNote(body: CreateNoteInput): Promise<Note> {
  const cookie = await authClient.getCookie();
  return callEndpoint(notesContract.create, { body, cookie });
}

export async function deleteNote(id: string): Promise<Note> {
  const cookie = await authClient.getCookie();
  return callEndpoint(notesContract.remove, { params: { id }, cookie });
}
```

`callEndpoint` in `@/lib/api-client` wraps the same shared client as the web app. It adds the
`cookie` option, sends `Accept-Language` for the current locale, and parses every response with
the contract's schema. As on the web, `listNotes` asks for no particular page and gets the first
one, `{ items, total, page, pageSize }`.

## Validation messages

The mobile form has no form library. It parses the draft with `createNoteSchema` and turns the
first issue into a message, by its Zod code:

```ts title="apps/mobile/src/features/notes/utils/notes-validation.utils.ts"
import type { TFunction } from 'i18next';
import type { z } from 'zod';

import { NOTE_BODY_MAX_LENGTH, NOTE_TITLE_MAX_LENGTH } from '@stack88/schemas';

export function noteValidationMessage(t: TFunction<'notes'>, error: z.ZodError): string {
  const issue = error.issues[0];

  if (issue?.code !== 'too_big') {
    return t('validation.titleRequired');
  }

  const maxLength = issue.path[0] === 'title' ? NOTE_TITLE_MAX_LENGTH : NOTE_BODY_MAX_LENGTH;
  return t('validation.tooLong', { count: maxLength });
}
```

The limits come from `@stack88/schemas`, the constants the schema itself uses, so the message and
the rule cannot disagree.

## The hooks

As on the web, each use case gets one hook, and the components only render what it returns.

### The list

`useNotes` loads the first page once and cancels the request if the screen unmounts first. After
that it keeps the list in step locally: a created note is prepended, a deleted one filtered out,
and the total follows, with no refetch:

```ts title="apps/mobile/src/features/notes/hooks/useNotes.ts"
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Note } from '@stack88/schemas';

import { deleteNote, listNotes } from '@/features/notes/api/notes.api';

export function useNotes() {
  const { t } = useTranslation('common');
  const [notes, setNotes] = useState<Note[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadNotes(): Promise<void> {
      try {
        const page = await listNotes(controller.signal);
        setNotes(page.items);
        setTotal(page.total);
      } catch {
        if (!controller.signal.aborted) {
          setLoadFailed(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadNotes();

    return () => {
      controller.abort();
    };
  }, []);

  function add(note: Note): void {
    setNotes((current) => [note, ...current]);
    setTotal((current) => current + 1);
  }

  async function remove(id: string): Promise<void> {
    setErrorMessage(null);

    try {
      await deleteNote(id);
      setNotes((current) => current.filter((note) => note.id !== id));
      setTotal((current) => current - 1);
    } catch (reason: unknown) {
      setErrorMessage(reason instanceof Error ? reason.message : t('errors.unexpected'));
    }
  }

  return {
    notes,
    total,
    isLoading,
    loadFailed,
    errorMessage,
    add,
    remove,
  };
}
```

Every response is parsed by the contract, so the note the API returns from `create` is already a
valid `Note` and can go straight into the list.

### The form

`useCreateNote` keeps the draft, validates it with the shared schema before any request, and hands
the created note to whoever owns the list:

```ts title="apps/mobile/src/features/notes/hooks/useCreateNote.ts"
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { createNoteSchema, type CreateNoteInput, type Note } from '@stack88/schemas';

import { createNote } from '@/features/notes/api/notes.api';
import { noteValidationMessage } from '@/features/notes/utils/notes-validation.utils';

const EMPTY_DRAFT: CreateNoteInput = { title: '', body: '' };

export function useCreateNote(onCreated: (note: Note) => void) {
  const { t } = useTranslation('notes');
  const { t: tCommon } = useTranslation('common');
  const [draft, setDraft] = useState<CreateNoteInput>(EMPTY_DRAFT);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function save(): Promise<void> {
    const parsed = createNoteSchema.safeParse(draft);

    if (!parsed.success) {
      setErrorMessage(noteValidationMessage(t, parsed.error));
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);

    try {
      onCreated(await createNote(parsed.data));
      setDraft(EMPTY_DRAFT);
    } catch (reason: unknown) {
      setErrorMessage(reason instanceof Error ? reason.message : tCommon('errors.unexpected'));
    } finally {
      setIsSaving(false);
    }
  }

  return {
    draft,
    errorMessage,
    isSaving,
    setTitle: (title: string) => setDraft((current) => ({ ...current, title })),
    setBody: (body: string) => setDraft((current) => ({ ...current, body })),
    save,
  };
}
```

It sends `parsed.data`, not the raw draft, so the title arrives trimmed, exactly as from the web
form.

### Why no query library

The mobile app has two screens and fetches on mount, so plain state is enough, and the app's
existing `useProfile` hook works the same way. When screens start sharing server data, TanStack
Query is the upgrade: the `api/` functions stay as they are, and `queries/` options join them as
in the web app.

## The components and the screen

The styles live in one `StyleSheet` beside the screen, built from the app's theme constants:

```ts title="apps/mobile/src/features/notes/screens/notes-screen.styles.ts"
import { StyleSheet } from 'react-native';

import { THEME_COLORS } from '@/shared/styles/theme.constants';

export const notesScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 12,
    backgroundColor: THEME_COLORS.CANVAS,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: THEME_COLORS.INK,
  },
  input: {
    borderWidth: 1,
    borderColor: THEME_COLORS.BORDER,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: THEME_COLORS.INK,
    backgroundColor: THEME_COLORS.SURFACE,
  },
  button: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: THEME_COLORS.INK,
  },
  buttonText: {
    color: THEME_COLORS.SURFACE,
    fontWeight: '600',
    fontSize: 14,
  },
  error: {
    color: THEME_COLORS.DANGER,
    fontSize: 14,
  },
  meta: {
    fontSize: 14,
    color: THEME_COLORS.MUTED,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME_COLORS.SURFACE_MUTED,
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME_COLORS.INK,
  },
  delete: {
    color: THEME_COLORS.DANGER,
    fontSize: 14,
    fontWeight: '600',
  },
});
```

### The form and the row

```tsx title="apps/mobile/src/features/notes/components/NoteForm.tsx"
import { useTranslation } from 'react-i18next';
import { Pressable, Text, TextInput } from 'react-native';

import type { Note } from '@stack88/schemas';

import { useCreateNote } from '@/features/notes/hooks/useCreateNote';
import { notesScreenStyles } from '@/features/notes/screens/notes-screen.styles';

type Props = {
  onCreated: (note: Note) => void;
};

export function NoteForm({ onCreated }: Props) {
  const { t } = useTranslation('notes');
  const vm = useCreateNote(onCreated);

  return (
    <>
      <TextInput
        accessibilityLabel={t('fields.title')}
        onChangeText={vm.setTitle}
        placeholder={t('fields.title')}
        style={notesScreenStyles.input}
        value={vm.draft.title}
      />
      <TextInput
        accessibilityLabel={t('fields.body')}
        multiline
        onChangeText={vm.setBody}
        placeholder={t('fields.body')}
        style={notesScreenStyles.input}
        value={vm.draft.body}
      />
      {vm.errorMessage ? <Text style={notesScreenStyles.error}>{vm.errorMessage}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: vm.isSaving }}
        disabled={vm.isSaving}
        onPress={() => void vm.save()}
        style={notesScreenStyles.button}
      >
        <Text style={notesScreenStyles.buttonText}>
          {vm.isSaving ? t('form.submitting') : t('form.submit')}
        </Text>
      </Pressable>
    </>
  );
}
```

```tsx title="apps/mobile/src/features/notes/components/NoteRow.tsx"
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

import type { Note } from '@stack88/schemas';

import { notesScreenStyles } from '@/features/notes/screens/notes-screen.styles';

type Props = {
  note: Note;
  onDelete: (id: string) => void;
};

export function NoteRow({ note, onDelete }: Props) {
  const { t } = useTranslation('notes');

  return (
    <View style={notesScreenStyles.row}>
      <View style={notesScreenStyles.rowText}>
        <Text style={notesScreenStyles.rowTitle}>{note.title}</Text>
        {note.body ? <Text style={notesScreenStyles.meta}>{note.body}</Text> : null}
      </View>
      <Pressable
        accessibilityLabel={t('deleteLabel', { title: note.title })}
        accessibilityRole="button"
        onPress={() => onDelete(note.id)}
      >
        <Text style={notesScreenStyles.delete}>{t('delete')}</Text>
      </Pressable>
    </View>
  );
}
```

### The screen

The screen owns the list hook and wires the form's callback to it:

```tsx title="apps/mobile/src/features/notes/screens/NotesScreen.tsx"
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';

import { NoteForm } from '@/features/notes/components/NoteForm';
import { NoteRow } from '@/features/notes/components/NoteRow';
import { useNotes } from '@/features/notes/hooks/useNotes';

import { notesScreenStyles } from './notes-screen.styles';

export function NotesScreen() {
  const { t } = useTranslation('notes');
  const vm = useNotes();

  return (
    <View style={notesScreenStyles.container}>
      <Text accessibilityRole="header" style={notesScreenStyles.title}>
        {t('title')}
      </Text>
      <NoteForm onCreated={vm.add} />

      {vm.errorMessage ? <Text style={notesScreenStyles.error}>{vm.errorMessage}</Text> : null}
      {vm.isLoading ? <ActivityIndicator /> : null}
      {vm.loadFailed ? <Text style={notesScreenStyles.error}>{t('loadError')}</Text> : null}
      {vm.isLoading || vm.loadFailed ? null : (
        <FlatList
          data={vm.notes}
          keyExtractor={(note) => note.id}
          ListEmptyComponent={<Text style={notesScreenStyles.meta}>{t('empty')}</Text>}
          ListHeaderComponent={
            <Text style={notesScreenStyles.meta}>{t('count', { count: vm.total })}</Text>
          }
          renderItem={({ item }) => <NoteRow note={item} onDelete={(id) => void vm.remove(id)} />}
        />
      )}
    </View>
  );
}
```

Each function stays under the lint limit of 60 lines, which is why the form and the row are their
own components rather than part of the screen.

## Show the screen

The app has no navigator yet: `App.tsx` gates between the sign-in screen and the profile screen on
the session. Show the notes under the profile:

```tsx title="apps/mobile/App.tsx"
import { ActivityIndicator, View } from 'react-native';

import '@/lib/i18n/i18n';

import { AuthScreen } from '@/features/auth/screens/AuthScreen';
import { NotesScreen } from '@/features/notes/screens/NotesScreen';
import { ProfileScreen } from '@/features/users/screens/ProfileScreen';
import { authClient } from '@/lib/auth-client';

import { appStyles } from './app.styles';

export default function App() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <View style={appStyles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!session?.user) {
    return <AuthScreen />;
  }

  return (
    <View style={appStyles.signedIn}>
      <ProfileScreen />
      <NotesScreen />
    </View>
  );
}
```

```ts title="apps/mobile/app.styles.ts"
import { StyleSheet } from 'react-native';

import { THEME_COLORS } from '@/shared/styles/theme.constants';

export const appStyles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME_COLORS.CANVAS,
  },
  signedIn: {
    flex: 1,
  },
});
```

Both screens take `flex: 1`, so they share the height. `App.tsx` is the composition root, the
mobile counterpart of a route file, and the one place that may import more than one feature.

A third screen is the point to add `expo-router`, as the mobile README notes. The features stay as
they are; only `App.tsx` gives way to a route folder.

### Try it

```sh
pnpm --filter @stack88/mobile typecheck
pnpm --filter @stack88/mobile lint
pnpm --filter @stack88/mobile dev
```

On a physical device, point `EXPO_PUBLIC_API_URL` in `apps/mobile/.env` at your machine's LAN
address rather than `localhost`. Arabic copy loads, but screens still lay out left to right: the
mobile README explains why right to left is deferred.

The feature now runs everywhere. The [last page](/docs/tutorial/tests-and-the-gate/) proves it.
