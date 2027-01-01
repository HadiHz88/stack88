---
title: 'Sign-in methods'
description: 'Passwords, email codes, magic links, passkeys, Google, Apple, GitHub and two-step verification, chosen in the environment.'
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

A project created with [a smaller start](/docs/create-project/#a-smaller-start) has the web pages for
passwords only, and `AUTH_METHODS=password`.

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

## Google, Apple and GitHub

These are off until you give the API their keys, and their buttons appear only then. Each works on
its own:

```sh title="apps/api/.env"
AUTH_GOOGLE_CLIENT_ID=
AUTH_GOOGLE_CLIENT_SECRET=
AUTH_APPLE_CLIENT_ID=
AUTH_APPLE_TEAM_ID=
AUTH_APPLE_KEY_ID=
AUTH_APPLE_PRIVATE_KEY=
AUTH_GITHUB_CLIENT_ID=
AUTH_GITHUB_CLIENT_SECRET=
```

For Google and GitHub:

1. Create an OAuth client of type **Web application** in the
   [Google Cloud console](https://console.cloud.google.com/auth/clients), or an OAuth app in
   [GitHub's developer settings](https://github.com/settings/developers).
2. Give it the callback address: your `API_PUBLIC_URL` followed by `/api/auth/callback/google` or
   `/api/auth/callback/github`. In development that is
   `http://localhost:3000/api/auth/callback/google`.
3. Copy the client ID and the secret into the environment and restart the API. One without the other
   stops it at startup.

A GitHub OAuth app takes a single callback address, so create one for development and one for
production.

### Apple

Apple asks for more, and needs a paid [Apple Developer](https://developer.apple.com/programs/)
membership. It also refuses `http` and `localhost`, so you can only try it with the API on a public
`https` address, such as a staging server or a tunnel.

In [Certificates, Identifiers & Profiles](https://developer.apple.com/account/resources/identifiers/list):

1. Create an **App ID** with **Sign in with Apple** turned on.
2. Create a **Services ID**. Turn on **Sign in with Apple**, choose the App ID, and enter the domain
   of your API and the return URL: your `API_PUBLIC_URL` followed by `/api/auth/callback/apple`. The
   identifier of this Services ID is `AUTH_APPLE_CLIENT_ID`.
3. Create a **key** with **Sign in with Apple** turned on, and download its `.p8` file, which Apple
   offers once. The key's ID is `AUTH_APPLE_KEY_ID`, and `AUTH_APPLE_TEAM_ID` is on your membership
   page.
4. Put the content of the file in `AUTH_APPLE_PRIVATE_KEY`, on one line with `\n` for each line
   break. This prints it that way:

```sh
awk '{printf "%s\\n", $0}' AuthKey_XXXXXXXXXX.p8
```

Other guides have you generate a client secret and replace it every six months. The API signs a new
one for each sign-in, so there is nothing to renew.

Two things differ for the people who use it:

- **They can hide their email.** You then get an address at `privaterelay.appleid.com` that forwards
  to theirs. It matches no account they already have here, so they get a new one. Apple only forwards
  mail from senders you register, so add the address or domain of `EMAIL_FROM` under **Services**,
  **Sign in with Apple for Email Communication**.
- **Apple sends their name once**, the first time they agree. Someone who deletes their account and
  comes back is named after their email address, until they change it in the settings.

### What happens to accounts

- **Someone new** gets an account with a confirmed email and no password. An address that the
  service has not confirmed is refused.
- **Someone who already has an account with that email** signs in to it, once they have confirmed the
  address here. Until then they are asked to sign in the usual way first. Otherwise a stranger could
  sign up with your address, wait for you to arrive with Google, and share the account. With
  `AUTH_EMAIL_VERIFICATION=off` nobody is asked to confirm, so existing password accounts stay
  separate.
- **Someone with two-step verification** is still asked for their second code.
- **Without a password**, the settings offer a link by email to choose one, which two-step
  verification needs. Changing the email or deleting the account asks for an emailed code instead.
  Set up a real [email provider](/docs/email/) before you turn this on in production.

The person's picture from the service is not used, because the web app's Content-Security-Policy
allows images from your API only.

## Passwords

A password has at least 8 characters. Someone who forgets theirs gets a link by email that works
for an hour, and choosing a new password signs out every device.

In production, a new password that appears in a known data leak is refused, and the person is asked
for another. The API checks with [Have I Been Pwned](https://haveibeenpwned.com/Passwords), which
receives five characters of the password's hash and never the password. If the service does not
answer within two seconds, the password is accepted. To turn the check off, set
`refuseBreachedPasswords` to `false` in `better-auth.config.ts`.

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
| Google, Apple, GitHub | yes      | no, they need a real browser    | no                        |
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
    better-auth-social.options.ts      Google, Apple and GitHub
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
- **Another service, such as Microsoft or Discord:** Better Auth supports many. Add its name to
  `SOCIAL_PROVIDERS` in `packages/schemas`, its keys to the environment schema and `auth-env.utils.ts`,
  its options to `better-auth-social.options.ts`, and its name and icon to the web app's button.

In production, Better Auth limits how often one address can try, for example three password
attempts in ten seconds. Behind a proxy, set `TRUSTED_PROXIES`, or every visitor shares one limit.
With several instances, use Redis (`CACHE_PROVIDER=redis`) so they count together.

The [API README](https://github.com/HadiHz88/stack88/blob/master/apps/api/README.md#auth) covers the
rest, including what replacing Better Auth would involve.
