---
title: 'Mobile app'
description: 'What the Expo app has today, how to open it on a phone, and what to add before you put it in a store.'
section: 'Apps'
order: 2
---

`apps/mobile` is an [Expo](https://docs.expo.dev) app on the same API as the web app. It is a starting
point rather than a finished app: sign-in, a profile and a language picker, wired the way the rest of
your screens should be.

**The app is experimental.** It has not been run in a simulator yet, and it has no screen for deleting
an account, which Apple requires in any app with sign-up.

## What is in it

| It has                                    | It does not have yet                             |
| ----------------------------------------- | ------------------------------------------------ |
| Signing in and up with a password         | codes, passkeys, two-step verification           |
| The session in the phone's secure store   | changing an email, deleting an account           |
| Calls to the API through shared contracts | navigation between screens, or a styling library |
| English, French and Arabic                | a mirrored layout for Arabic                     |
| Its own tests                             | store builds                                     |

Someone whose account needs a second step gets a message that points to the web app.

## Run it

With the API running:

```sh
pnpm --filter @my-app/mobile dev
```

Press `i` for the iOS simulator or `a` for an Android emulator, or scan the QR code with Expo Go on a
phone. Expo Go has to match the app's Expo version, 57. If it refuses to open the project,
[Expo's page about that](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/) lists what
to do.

### On a real phone

To a phone, `localhost` is the phone itself. Give the app your computer's address on the network:

```sh title="apps/mobile/.env"
EXPO_PUBLIC_API_URL=http://192.168.1.20:3000
```

Both have to be on the same network. Restart Expo after the change, because the address is written
into the bundle.

An Android emulator has the same problem and its own answer: there, your computer is `10.0.2.2`.

## How it is organised

The folders are those of the web app, with `screens/` in place of routes and `@/` in place of `$/`:

```tree
apps/mobile/
  App.tsx                  chooses between signing in and the app
  src/
    lib/                   the API client, the auth client, languages
    shared/                the language picker and the colours
    features/
      auth/
      users/
```

A screen draws, and a hook decides, as on the
[web](/docs/components-and-hooks/). [The mobile screen](/docs/tutorial/mobile-screen/) in the tutorial
builds a whole feature this way.

## What it shares with the web app

- **Contracts and schemas.** A change to an endpoint that breaks the app fails its type check.
- **Translations**, except for the interface text only the web uses.
- **The API's error messages**, which arrive already translated.

It does not share components. `@my-app/ui` is made for browsers, and React Native draws native views.
The colours in `shared/styles/theme.constants.ts` are the app's own, so change them there as well when
you [change the theme](/ui/theming/).

## Add navigation

`App.tsx` shows one of two screens, which is all it needs for now. When you add a third, install
[Expo Router](https://docs.expo.dev/router/introduction/). Keep its route files as thin as the web app's
and leave the screens in `features/`.

## Before you ship

- **Name and scheme**: `app.json` has the name, and the scheme that links use to open the app. The
  scheme is also in `src/lib/auth-client.constants.ts` and in the API's `TRUSTED_ORIGINS`. All three
  must match, or the API refuses to sign people in.
- **Identifiers**: add `ios.bundleIdentifier` and `android.package` to `app.json`. They cannot change
  after the first release.
- **The API's address**: set `EXPO_PUBLIC_API_URL` to the public one, with HTTPS, when you build.
- **Icon and splash screen**: none are set.
- **Account deletion**: Apple
  [requires it](https://developer.apple.com/support/offering-account-deletion-in-your-app/) inside any
  app where people can sign up. The API can do it, and the app has no screen for it yet.
- **Builds**: not set up. [EAS](https://docs.expo.dev/build/introduction/), Expo's build service, needs
  an Expo account and your signing credentials.
