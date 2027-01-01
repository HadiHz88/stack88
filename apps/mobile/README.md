# @stack88/mobile

An experimental Expo 57 + React Native app wired to the same backend as `apps/web`: a Better Auth
session (`@better-auth/expo` with `expo-secure-store`), REST contracts (`@stack88/contracts`), Zod
schemas (`@stack88/schemas`) and shared translations (`@stack88/i18n`).

There is no `build` script — a native binary build is an EAS concern, and EAS is deferred until an
Expo account is configured, so the root `pnpm build` skips this workspace.

```sh
cp apps/mobile/.env.example apps/mobile/.env
pnpm --filter @stack88/mobile dev        # expo start
pnpm --filter @stack88/mobile ios        # expo start --ios
pnpm --filter @stack88/mobile android    # expo start --android
pnpm --filter @stack88/mobile test       # vitest unit tests
pnpm --filter @stack88/mobile typecheck
pnpm --filter @stack88/mobile run clean  # .expo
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
app.json                           Expo config (`name`, `slug`, `scheme: "stack88"`)
index.ts                           registerRootComponent(App)
App.tsx                            session gate between AuthScreen and ProfileScreen
src/
  lib/
    env.ts                         Zod-validated EXPO_PUBLIC_API_URL (schema in env.schema.ts)
    i18n/i18n.ts                   i18next + react-i18next over @stack88/i18n
    auth-client.ts                 Better Auth React client with expoClient(SecureStore)
    api-client.ts                  contract-typed client (@stack88/contracts/client) passing the session cookie + Accept-Language
  shared/
    components/LocaleSwitcher.tsx  language picker
    styles/theme.constants.ts      colour tokens
  features/
    auth/
      api/auth.api.ts              password sign-in and sign-up through authClient
      hooks/useAuthForm.ts         form state for AuthScreen
      utils/auth-errors.utils.ts   better-auth error codes to `auth` and `common` copy
      screens/AuthScreen.tsx       sign-in / sign-up screen with locale switcher
    users/
      api/users.api.ts             getMe() via usersContract.me
      hooks/useProfile.ts          loads the signed-in user for ProfileScreen
      hooks/useSignOut.ts          ends the session, and says while it runs
      screens/ProfileScreen.tsx    displays the profile and the sign-out button
```

## Intentionally deferred

- **EAS (`eas.json`)** — requires an Expo account and signing credentials.
- **Right-to-left layout** — copy in Arabic or another such language loads, but screens still lay out left to right. React
  Native flips layout through `I18nManager.forceRTL`, which only applies after an app restart, so
  switching to one needs that restart wired in (`expo-updates`' `reloadAsync`).
- **`expo-router` / styling library** — add once screens grow beyond the auth + profile baseline;
  keep product logic under `src/features/<domain>/`.
- **Sign-in beyond email and password** — the API also offers emailed codes, magic links, passkeys
  and two-step verification (`AUTH_METHODS`), but this app signs in with a password only. An
  account that needs a second step or an unconfirmed email gets a message pointing to the web app.
  Codes and two-step verification come next, through `emailOTPClient` and `twoFactorClient`; read
  `GET /v1/auth/config` first, as the web app does, before relying on any of them.
