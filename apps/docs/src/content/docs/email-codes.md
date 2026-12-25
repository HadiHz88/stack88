---
title: 'Codes and magic links'
description: 'Signing in from an inbox: how long a code or a link lasts, and what to set up before launch.'
section: 'Authentication'
order: 2
---

Both methods prove the same thing, that a person can open their email. A code is typed into the page
they already have open. A link opens a new one.

## Which one to offer

|                   | Email code                     | Magic link                      |
| ----------------- | ------------------------------ | ------------------------------- |
| The person        | copies six digits              | clicks once                     |
| Signs in          | the app they are already using | the browser that opens the link |
| On another device | works, they type the code      | signs in the wrong device       |
| Desktop app       | yes                            | hidden                          |
| On by default     | yes                            | no                              |

Offer codes first. Add links for a product that lives only in a browser. Both are names in
[`AUTH_METHODS`](/docs/sign-in/#choose-the-methods):

```sh title="apps/api/.env"
AUTH_METHODS=email-code,magic-link
```

## What protects them

- A code or a link lasts **10 minutes** and works **once**.
- A code allows **five attempts**, and then the person has to ask for another.
- Both are stored hashed, so a copy of the database does not contain a usable one.
- The answer is the same whether or not the address has an account, so the form cannot be used to
  find out who does.

A sign-in from an inbox also confirms the address.

## New people

While `password` is on, a code or a link only signs in accounts that exist, because signing up asks
for a password. Without `password`, the first code or link sent to an address creates its account.

## The same code confirms an address

Accounts made with a password confirm their email with a code of the same kind. It works in the
desktop and mobile apps, where a link would open the browser instead.
[Passwords](/docs/sign-in/#passwords) has the setting that says when.

## Before you launch

In development nothing is sent. The code or the link is printed in the API's log. Production needs
a [real email provider](/docs/email/#send-real-email), and the API refuses to start without one while
these methods are on.

People who sign in this way wait for an email every time, so check that yours arrive within seconds
and stay out of spam.

## Change the limits

The numbers are in `apps/api/src/lib/better-auth/better-auth.constants.ts`. The emails state the
same number of minutes, so they follow.

To change the number of digits, change `AUTH_OTP_LENGTH` there, together with `AUTH_CODE_LENGTH` and
`AUTH_CODE_PATTERN` in the web app's `features/auth/model/auth.constants.ts`. That field also takes
the codes of authenticator apps, which have six digits.
