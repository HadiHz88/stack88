# @monostack-kit/mobile

An empty Expo 57 + React Native scaffold. It lints and typechecks; `App.tsx` returns `null`, so
there is no screen yet. There is no `build` script — a mobile build is an EAS concern, and EAS is not
configured (see below), so the root `pnpm build` skips this workspace.

```sh
pnpm --filter @monostack-kit/mobile dev        # expo start
pnpm --filter @monostack-kit/mobile ios        # expo start --ios
pnpm --filter @monostack-kit/mobile android    # expo start --android
pnpm --filter @monostack-kit/mobile typecheck
pnpm --filter @monostack-kit/mobile run clean  # .expo
```

`run` is required for `clean` only: pnpm 11 has a built-in `clean` command that shadows the script
under a filter. Note that `expo start` is interactive and persistent, so the root `pnpm dev` brings
its CLI up alongside the other apps.

## What is here

```text
app.json           the Expo config: name, slug, version
index.ts           registerRootComponent(App)
App.tsx            returns null
tsconfig.json      expo/tsconfig.base + @monostack-kit/ts-config/react-native.json
.oxlintrc.json     extends @monostack-kit/oxlint-config/react-native.json
```

## The conventions it will follow

- Expo with the managed workflow. `expo-router` is the intended router when screens arrive, which
  makes `app/` the routing directory; product code still goes in `src/features/<domain>/`, following
  the split described in [`apps/web/README.md`](../web/README.md).
- Shared contracts come from `@monostack-kit/schemas`, the same package the API and web app use.
- Components that end up shared with the web app go to `packages/ui` only once both actually need
  them — React Native and DOM components rarely share an implementation.

## Intentionally not there

- **EAS is deferred.** No `eas.json`, no project id, no credentials, no build or submit profiles.
  Development commands work against Expo Go; producing an installable binary is the next step and it
  needs an Expo account, so it is left for a human to set up.
- No navigation, no state management, no styling system, no tests, no environment access.
