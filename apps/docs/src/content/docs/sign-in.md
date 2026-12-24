---
title: 'Sign-in methods'
description: 'Passwords, email codes, magic links, passkeys and two-step verification, chosen with one environment variable.'
section: 'Authentication'
order: 1
lesson: sign-in
---

Sign-in is rarely one form. It is also the reset email, the address nobody confirmed, the code that
gets guessed, the phone that gets lost, and a desktop app that cannot keep cookies. stack88 ships
those parts finished, for five methods, and you pick the ones your product offers.

[Better Auth](https://better-auth.com) does the work behind them. The API mounts it at `/api/auth`,
and the web app has the pages.

## Choose the methods

`AUTH_METHODS` is a comma-separated list. Left blank, it means this:

```sh title="apps/api/.env"
AUTH_METHODS=password,email-code,passkey,two-factor
```

| Method       | What the person does                       | What it solves                                    | On by default |
| ------------ | ------------------------------------------ | ------------------------------------------------- | ------------- |
| `password`   | types an email and a password              | works everywhere, with no inbox needed to sign in | yes           |
| `email-code` | types a 6-digit code from their inbox      | a forgotten password no longer blocks anyone      | yes           |
| `magic-link` | opens a link from their inbox              | nothing to remember and nothing to type           | no            |
| `passkey`    | uses a fingerprint, a face or a device PIN | no secret to steal, and nothing to phish          | yes           |
| `two-factor` | enters a second code from their phone      | a leaked password or an open inbox is not enough  | yes           |

Restart the API after changing the list. A method you leave out loses its routes, which answer
`404`, and the web app stops showing it: it reads the list from `GET /v1/auth/config`, so there is
nothing to change there. The database schema stays the same whatever you choose.

To go without passwords, leave `password` and `two-factor` out:

```sh title="apps/api/.env"
AUTH_METHODS=email-code,passkey
```

Codes and links then create the account the first time an address is used. While `password` is on
they never do, because sign-up asks for one.

A list that would lock people out stops the API at startup, with the reason:

```text
Invalid environment variables:
✖ AUTH_METHODS needs password, email-code or magic-link to sign up with
  → at AUTH_METHODS
```

It also refuses `two-factor` without `password`, a passkey domain that matches none of your sites,
and, in production, a setup that depends on email while `EMAIL_PROVIDER` is `log`, which sends
nothing.

## Passwords

A password has at least 8 characters. Someone who forgets theirs gets a link by email that works
for an hour, and choosing a new password signs out every device.

`AUTH_EMAIL_VERIFICATION` decides what happens until a password account confirms its address:

| Value      | At sign-up                             | Until it is confirmed                      |
| ---------- | -------------------------------------- | ------------------------------------------ |
| `optional` | mails a code and signs the person in   | the web app shows a banner; the default    |
| `required` | mails a code and does not sign them in | sign-in is refused, and mails another code |
| `off`      | mails nothing                          | nothing                                    |

Confirmation uses a code rather than a link, because a link would open the browser instead of the
desktop or mobile app. Signing in with a code or a magic link confirms the address by itself.

## The other methods

Each has a page with its limits, its settings and what people see:

- [Codes and magic links](/docs/email-codes/): signing in from an inbox
- [Passkeys](/docs/passkeys/): a fingerprint, a face or a device PIN
- [Two-step verification](/docs/two-step-verification/): a second code from a phone

[Sessions in your code](/docs/sessions/) covers what comes after: finding out who is signed in.

## What each app supports

|                       | Web      | Desktop                         | Mobile                    |
| --------------------- | -------- | ------------------------------- | ------------------------- |
| Password              | yes      | yes                             | yes                       |
| Email code            | yes      | yes                             | not yet                   |
| Magic link            | yes      | no, it opens the browser        | no                        |
| Passkey               | yes      | no, WebAuthn refuses its origin | not yet                   |
| Two-step verification | yes      | yes                             | points to the web app     |
| Where the session is  | a cookie | a token, sent as `Bearer`       | the device's secure store |

The mobile app signs in with a password only, so keep `password` on while you ship it as it is.

## Change how it works

```tree
apps/api/src/
  lib/better-auth/
    better-auth.constants.ts           lifetimes, attempts, the app name people see
    better-auth-plugins.options.ts     email codes, magic links
    better-auth-two-factor.options.ts  two-step verification, and which sign-ins ask for it
    better-auth.options.ts             passwords, passkeys, sessions
  core/auth/                           what the rest of the API may import
apps/web/src/
  features/auth/                       forms, hooks and error copy
  routes/_auth/                        one page per step
```

- **How long a code or a link lasts:** the constants in `better-auth.constants.ts`. The emails state
  the same number, so they follow.
- **The length of a code:** `AUTH_OTP_LENGTH` in that file, together with `AUTH_CODE_LENGTH` and
  `AUTH_CODE_PATTERN` in the web app's `features/auth/model/auth.constants.ts`. The web app uses one
  field for emailed and authenticator codes, and authenticator apps show six digits.
- **The name in authenticator apps and passkey prompts:** `AUTH_APP_NAME`.
- **The emails:** see [Email](/docs/email/) for how they are built and sent. In development nothing
  is sent, and the code or link is printed in the API's log.
- **Signing in with Google, GitHub and others:** not set up. Better Auth supports it through
  `socialProviders`, and the `accounts` table already has the columns. You add the provider's keys
  to the environment schema, the option, and a button.

In production, Better Auth limits how often one address can try, for example three password
attempts in ten seconds. Behind a proxy, set `TRUSTED_PROXIES`, or every visitor shares one limit.
With several instances, use Redis (`CACHE_PROVIDER=redis`) so they count together.

The [API README](https://github.com/HadiHz88/stack88/blob/master/apps/api/README.md#auth) covers the
rest, including what replacing Better Auth would involve.
