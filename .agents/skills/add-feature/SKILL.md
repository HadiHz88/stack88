---
name: add-feature
description: Scaffold a new product feature in a client app (apps/web or apps/mobile) using shared contracts, feature-sliced folders, path aliases, TanStack Query/Router, and strict layer boundaries. Use when adding a UI feature, screen, route, role-guarded page, header navigation link, form, hook, or API client call.
---

# Add a Frontend Feature

Features live under `src/features/<domain>/` in the client apps, consuming endpoints defined in `@stack88/contracts`.

## 1. Confirm shared contract exists

If the feature calls the API, ensure schemas and endpoints exist in `@stack88/schemas` and `@stack88/contracts` (see the `add-api-domain` skill) and build them so `dist/` is fresh:

```bash
pnpm --filter @stack88/schemas --filter @stack88/contracts build
```

If the pages list, create and edit the signed-in user's own records, generate them instead of writing step 2 by hand:

```bash
pnpm kit generate web-feature <plural-kebab-name>
```

It needs a domain made with `api-domain --owned` that still has its `name` field. Run the web build it prints, which rewrites `routeTree.gen.ts`, then translate `title` in the new `packages/i18n/locales/*/<name>.json` and add your own fields. Use step 2 as the guide for anything else.

## 2. Create the feature slice

Only create the subfolders you actually need. Never add an `index.ts` barrel.

### `apps/web/src/features/<domain>/` (alias: `$/*`, never `../`)

- `model/<domain>.constants.ts` — query keys (`as const`) and constants.
- `model/<domain>.types.ts` — `type` aliases (`import type` only).
- `utils/<domain>.utils.ts` — pure helpers (may not import `api/`, `queries/`, `hooks/`, `components/`).
- `api/<domain>.api.ts` — wraps `callEndpoint` from `$/lib/api-client`:

```ts
import { postsContract } from '@stack88/contracts';
import type { PostPage } from '@stack88/schemas';

import type { PostsListQuery } from '$/features/posts/model/posts.types';
import { callEndpoint } from '$/lib/api-client';

export function listPosts(query: PostsListQuery, signal?: AbortSignal): Promise<PostPage> {
  return callEndpoint(postsContract.list, { query, signal });
}
```

- `queries/<domain>.queries.ts` — TanStack Query `queryOptions(...)` referencing `model/<domain>.constants`.
- `hooks/use<UseCase>.ts` — one per-use-case MVVM ViewModel hook per file: owns `react-hook-form` + `zodResolver`, `useQuery`/`useMutation`, `useSession()`, toast feedback (`toast` from `@stack88/ui`), and derived state so components stay thin Views with no prop drilling.
  For form field errors, call `useFieldErrors(form, toMessage)` from `$/shared/hooks/useFieldErrors` and return the messages per field (`fieldErrors: { name: fieldError('name') }`, see `features/users/hooks/useUpdateProfile.ts`). Never read `form.formState.errors` directly: the React Compiler caches it. Auth forms use `useAuthFieldErrors(form)`, which wraps it with the `auth` namespace's messages.
- `components/<PascalCase>.tsx` — thin View component (one per file, named export) built from `@stack88/ui` primitives (`Button`, `Card`, `FormField`, `Input`, `Text`, `Callout`, `Badge`, `SegmentedControl`, `Spinner`, `Separator`). Use `useLocale()` from `$/shared/hooks/useLocale` (never `getLocale()`) during render so React Compiler stays reactive.
- Route in `apps/web/src/routes/_app/<route>.tsx` (signed-in pages; `_auth/` for signed-out ones). A route only composes feature components: it sets `head: () => pageTitle(i18n.t('<key>'))`, prefetches in `loader` with `prefetchQueryQuietly(context.queryClient, ...)` (`queryClient.query` underneath, never deprecated `ensureQueryData`/`fetchQuery`/`prefetchQuery`), and renders a `PageHeader` with its `PageBreadcrumbs` (`shared/components/layout/`) plus the feature's components with no props (URL search state is the one exception the route owns and passes down, as in `admin.tsx`). Forms, queries and mutations live in the components' hooks, not in the route. `apps/web/src/routes/_app/settings.tsx` is the model:

```tsx
export const Route = createFileRoute('/_app/settings')({
  head: () => pageTitle(i18n.t('settings')),
  loader: ({ context }) => prefetchQueryQuietly(context.queryClient, meQueryOptions),
  component: SettingsPage,
});

function SettingsPage() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();

  return (
    <div className="space-y-8">
      <PageHeader
        breadcrumbs={<PageBreadcrumbs current={tCommon('settings')} />}
        description={t('account.subtitle')}
        title={t('account.title')}
      />
      <ProfileSettings />
      <SecuritySettings />
    </div>
  );
}
```

A page about one record loads it with `queryOrNotFound` (`$/lib/query-client.utils`), which shows the not-found page for an unknown or malformed id and leaves any other failure to the error page. Its components then read the record with `useSuspenseQuery`, with no loading or error branch:

```tsx
export const Route = createFileRoute('/_app/notes/$noteId')({
  loader: ({ context, params }) =>
    queryOrNotFound(context.queryClient, noteQueryOptions(params.noteId)),
  head: ({ loaderData }) => pageTitle(loaderData?.title ?? i18n.t('notes')),
  component: NotePage,
});
```

Set no `pendingComponent`, `errorComponent` or `notFoundComponent` on a page: `router.factory.ts` has the defaults (see Page states in `apps/web/README.md`).

Run `pnpm --filter @stack88/web build` (or `dev`) to regenerate `src/routeTree.gen.ts` — never hand-edit it.

### Guard a route by role (`apps/web`)

`/_app` (`apps/web/src/routes/_app.tsx`) already redirects anonymous visitors to `/sign-in` and puts `session` and `authConfig` on the route context. To limit a page to a role, check it in the child route's `beforeLoad` and throw `ForbiddenError`, which shows the not-authorized page, as `apps/web/src/routes/_app/admin.tsx` does:

```tsx
import { ADMIN_ROLE } from '@stack88/schemas';

import { ForbiddenError } from '$/lib/forbidden.error';

export const Route = createFileRoute('/_app/admin')({
  beforeLoad: ({ context }) => {
    if (context.session.user.role !== ADMIN_ROLE) {
      throw new ForbiddenError();
    }
  },
  // head, loader, component as above
});
```

Take role names from `@stack88/schemas`, never string literals. The guard only hides the page: the API controller must check the role too, with `@Roles([ADMIN_ROLE])` from `core/auth/auth.decorators` (see `apps/api/src/api/users/admin/users-admin.controller.ts`).

### Add the page to the header navigation (`apps/web`)

1. Add a `HeaderNavLink` to `apps/web/src/shared/components/layout/HeaderNav.tsx`, in the order the pages should appear:

   ```tsx
   <HeaderNavLink icon={<NotebookIcon aria-hidden="true" />} label={t('notes')} to="/notes" />
   ```

   Take the icon from `@stack88/ui/icons`. Pass `exact` only for `/`. `to` is type-checked against the route tree, so build once after adding the route.

2. Add the label key to `common` in all three locales (`packages/i18n/locales/{en,fr,ar}/common.json`, see `add-i18n-keys`); `HeaderNav` calls `useTranslation()` with the default namespace, `common`.
3. For a role-guarded page, show the link only for that role, like the admin link: `HeaderNav` takes `isAdmin`, which `Header` passes down from `apps/web/src/routes/_app.tsx` (`session.user.role === ADMIN_ROLE`). Add a prop the same way for another role. `HeaderNav` is in `shared/`, so it never imports a feature.

### `apps/mobile/src/features/<domain>/` (alias: `@/*`, never `../`)

Same slice structure, with:

- `api/<domain>.api.ts` — calls `callEndpoint` from `@/lib/api-client`, which sends the session cookie from `authClient.getCookie()` on every call.
- `screens/<PascalCase>Screen.tsx` + sibling `<kebab-case>-screen.styles.ts` (`StyleSheet.create(...)` using `@/shared/styles/theme.constants`).

## 3. Rules & boundaries

- **No parent relative imports (`../`)**: use the app's alias, given above; use `./` only for same-folder siblings.
- **No cross-feature imports**: move anything shared by two features into `src/shared/` (UI/utils) or `src/lib/` (app infrastructure).
- **Layer direction**: `lib/` -> `shared/` -> `features/` -> `routes/` (never backwards). `model/` and `utils/` never import `api/`, `queries/`, `hooks/`, `components/`, or `screens/`.
- **Named exports only** (`import/no-default-export`), except Expo's `App.tsx`.
- **Colocated tests**: `<file>.spec.ts` / `<file>.spec.tsx` beside the module under test.

## 4. Verify

```bash
pnpm --filter @stack88/web typecheck && pnpm --filter @stack88/web lint && pnpm --filter @stack88/web test
pnpm --filter @stack88/mobile typecheck && pnpm --filter @stack88/mobile lint && pnpm --filter @stack88/mobile test
pnpm check
```
