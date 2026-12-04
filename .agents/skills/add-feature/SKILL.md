---
name: add-feature
description: Scaffold a new product feature in apps/web and/or apps/mobile using shared contracts, feature-sliced folders, path aliases, TanStack Query/Router, and strict layer boundaries. Use when adding a UI feature, screen, route, hook, or API client call.
---

# Add a Frontend Feature

Features live under `src/features/<domain>/` in `apps/web` and `apps/mobile`, consuming endpoints defined in `@monostack-kit/contracts`.

## 1. Confirm shared contract exists

If the feature calls the API, ensure schemas and endpoints exist in `@monostack-kit/schemas` and `@monostack-kit/contracts` (see the `add-api-domain` skill) and build them so `dist/` is fresh:

```bash
pnpm --filter @monostack-kit/schemas --filter @monostack-kit/contracts build
```

## 2. Create the feature slice

Only create the subfolders you actually need. Never add an `index.ts` barrel.

### `apps/web/src/features/<domain>/` (alias: `$/*`, never `../`)

- `model/<domain>.constants.ts` — query keys (`as const`) and constants.
- `model/<domain>.types.ts` — `type` aliases (`import type` only).
- `utils/<domain>.utils.ts` — pure helpers (may not import `api/`, `queries/`, `hooks/`, `components/`).
- `api/<domain>.api.ts` — wraps `callEndpoint` from `$/lib/api-client`:

```ts
import { postsContract } from '@monostack-kit/contracts';
import type { Post } from '@monostack-kit/schemas';

import { callEndpoint } from '$/lib/api-client';

export function listPosts(signal?: AbortSignal): Promise<Post[]> {
  return callEndpoint(postsContract.list, { signal });
}
```

- `queries/<domain>.queries.ts` — TanStack Query `queryOptions(...)` referencing `model/<domain>.constants`.
- `hooks/use<UseCase>.ts` — one per-use-case MVVM ViewModel hook per file: owns `react-hook-form` + `zodResolver`, `useQuery`/`useMutation`, `useSession()`, toast feedback (`toast` from `@monostack-kit/ui`), and derived state so components stay thin Views with no prop drilling.
- `components/<PascalCase>.tsx` — thin View component (one per file, named export) built from `@monostack-kit/ui` primitives (`Button`, `Card`, `FormField`, `Input`, `Text`, `Callout`, `Badge`, `SegmentedControl`, `Spinner`, `Separator`). Use `useLocale()` from `$/shared/hooks/useLocale` (never `getLocale()`) during render so React Compiler stays reactive.
- Thin route in `apps/web/src/routes/_app/<route>.tsx` (or `_auth/`) that sets `head: () => pageTitle(...)`, prefetches with `prefetchQueryQuietly(context.queryClient, ...)` (using `queryClient.query`, never deprecated `ensureQueryData`/`fetchQuery`/`prefetchQuery`), and composes feature components with zero prop drilling. Run `pnpm --filter @monostack-kit/web build` (or `dev`) to regenerate `src/routeTree.gen.ts` — never hand-edit it.

### `apps/mobile/src/features/<domain>/` (alias: `@/*`, never `../`)

Same slice structure, with:
- `api/<domain>.api.ts` — passes the session cookie from `authClient.getCookie()` to `callEndpoint` from `@/lib/api-client`.
- `screens/<PascalCase>Screen.tsx` + sibling `<kebab-case>-screen.styles.ts` (`StyleSheet.create(...)` using `@/shared/styles/theme.constants`).

## 3. Rules & boundaries

- **No parent relative imports (`../`)**: use `$/*` in `apps/web` and `@/*` in `apps/mobile`; use `./` only for same-folder siblings.
- **No cross-feature imports**: move anything shared by two features into `src/shared/` (UI/utils) or `src/lib/` (app infrastructure).
- **Layer direction**: `lib/` -> `shared/` -> `features/` -> `routes/` (never backwards). `model/` and `utils/` never import `api/`, `queries/`, `hooks/`, `components/`, or `screens/`.
- **Named exports only** (`import/no-default-export`), except Expo's `App.tsx`.
- **Colocated tests**: `<file>.spec.ts` / `<file>.spec.tsx` beside the module under test.

## 4. Verify

```bash
pnpm --filter @monostack-kit/web typecheck && pnpm --filter @monostack-kit/web lint && pnpm --filter @monostack-kit/web test
pnpm --filter @monostack-kit/mobile typecheck && pnpm --filter @monostack-kit/mobile lint && pnpm --filter @monostack-kit/mobile test
pnpm check
```
