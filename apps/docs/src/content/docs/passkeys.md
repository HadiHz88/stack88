---
title: 'Passkeys'
description: 'Sign in with a fingerprint, a face or a device PIN, and the domain to choose before launch.'
section: 'Authentication'
order: 3
---

A passkey is a key kept by someone's device or password manager. They unlock it with a fingerprint, a
face or a PIN, and it answers only to your site. There is nothing to type, nothing to leak from
your database, and nothing a fake copy of your site can collect.

## What people see

They sign in some other way first, add a passkey in **Settings › Security**, and find a passkey
button on the sign-in page from then on. They can add several, and remove them in the same place.

A passkey cannot create an account, so `AUTH_METHODS` always needs a method that can. Keep one that
also works when the device is lost.

Someone with two-step verification is not asked for the second code after a passkey, because the
passkey already proves they hold the device.

## Choose the domain before launch

A passkey belongs to a domain, and only works there. By default that is the host of the first
`http(s)` address in `TRUSTED_ORIGINS`. If the web app is on a subdomain, use the parent:

```sh title="apps/api/.env"
TRUSTED_ORIGINS=https://app.example.com
AUTH_PASSKEY_RP_ID=example.com
```

Passkeys then keep working if the app moves to another subdomain.

**Changing this value later makes every existing passkey useless.** People can still sign in another
way and add a new one, but nobody warns them.

The API stops at startup when the domain matches none of your sites.

## On your machine

Passkeys work on `localhost` without HTTPS, so you can try them in development. They belong to
`localhost`, and are not the ones your real site will use.

## In the other apps

- **Desktop:** hidden. The browser engine refuses passkeys for the address the app runs on.
- **Mobile:** not built yet. A native app also has to prove that it belongs to your domain, with a
  file the domain serves.

## Where the code is

```tree
apps/api/src/
  lib/better-auth/better-auth.options.ts   the passkey plugin
apps/web/src/
  features/auth/hooks/
    usePasskeySignIn.ts                    the button on the sign-in page
    usePasskeyAdd.ts                       adding one in the settings
    usePasskeyDelete.ts
```

The name people see in the prompt is `AUTH_APP_NAME` in `better-auth.constants.ts`.
