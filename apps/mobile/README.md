# @monostack-kit/mobile

Expo 57 + React Native app wired to the same backend, Better Auth session layer (`@better-auth/expo`

- `expo-secure-store`), REST contracts (`@monostack-kit/contracts`), Zod schemas
  (`@monostack-kit/schemas`), and shared translations (`@monostack-kit/i18n`) as `apps/web`.

There is no `build` script — a native binary build is an EAS concern, and EAS is deferred until an
Expo account is configured, so the root `pnpm build` skips this workspace.

```sh
cp apps/mobile/.env.example apps/mobile/.env
pnpm --filter @monostack-kit/mobile dev        # expo start
pnpm --filter @monostack-kit/mobile ios        # expo start --ios
pnpm --filter @monostack-kit/mobile android    # expo start --android
pnpm --filter @monostack-kit/mobile test       # vitest unit tests
pnpm --filter @monostack-kit/mobile typecheck
pnpm --filter @monostack-kit/mobile run clean  # .expo
```

`run` is required for `clean` only: pnpm 12 has a built-in `clean` command that shadows the script
under a filter.

## Environment

| Variable              | Example                 | Purpose                                           |
| --------------------- | ----------------------- | ------------------------------------------------- |
| `EXPO_PUBLIC_API_URL` | `http://localhost:3000` | API origin (use your LAN IP on a physical device) |

`src/lib/env.ts` validates `EXPO_PUBLIC_API_URL` with Zod 4 and normalizes it to a bare origin.

## Directory layout

```text
app.json                           Expo config (`name`, `slug`, `scheme: "monostack-kit"`)
index.ts                           registerRootComponent(App)
App.tsx                            session gate between AuthScreen and ProfileScreen
src/
  lib/
    env.ts                         Zod-validated EXPO_PUBLIC_API_URL
    i18n.ts                        i18next + react-i18next over @monostack-kit/i18n (en/fr/ar)
    api-client.ts                  contract-typed fetch client forwarding Better Auth cookies + Accept-Language
  features/
    auth/
      api/auth-client.ts           Better Auth React client with expoClient(SecureStore) + adminClient()
      screens/AuthScreen.tsx       sign-in / sign-up screen with locale switcher
    users/
      api/users.api.ts             getMe() via usersContract.me
      screens/ProfileScreen.tsx    fetches GET /v1/users/me, displays profile + sign-out
```

## Intentionally deferred

- **EAS (`eas.json`)** — requires an Expo account and signing credentials.
- **Right-to-left layout** — Arabic copy loads, but screens still lay out left to right. React
  Native flips layout through `I18nManager.forceRTL`, which only applies after an app restart, so
  switching to Arabic needs that restart wired in (`expo-updates`' `reloadAsync`).
- **`expo-router` / styling library** — add once screens grow beyond the auth + profile baseline;
  keep product logic under `src/features/<domain>/`.
