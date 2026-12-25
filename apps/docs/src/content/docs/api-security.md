---
title: 'API security'
description: 'What the API refuses before your code runs: anonymous requests, floods, forged forms and unknown origins.'
section: 'Security'
order: 1
---

A new endpoint is protected without a line from you. This page lists what is in place, so you know
what to leave alone and which settings production needs.

## Private by default

A route without an annotation needs a session. Forgetting to protect one gives you a `401`, not a
leak. `@AllowAnonymous()` is what makes a route public, and it is easy to search for in a review.
[Users and roles](/docs/users-and-roles/) covers admin routes.

## Rate limits

Each client gets 100 requests a minute on each route, and far fewer on the ones that check a password
or a code. Behind a load balancer this needs one setting, or all your users share a single limit.
[Rate limits](/docs/rate-limits/) covers it.

## Which sites may call it

`TRUSTED_ORIGINS` is the one list. It decides three things:

- **CORS**: which web pages may read the API's answers with the session cookie.
- **CSRF**: a `POST`, `PUT`, `PATCH` or `DELETE` that another site triggers in someone's browser is
  refused, because browsers say where a request comes from.
- **Sign-in**: where better-auth accepts requests from and may send people back to.

It holds your web app's address, the desktop app's and the mobile app's scheme. Remove the
`localhost` entries in production.

## Headers

Every API response forbids framing and content sniffing and sends no referrer, and in production it
asks browsers to stay on HTTPS.

The web app's production build carries a Content-Security-Policy: scripts only from its own files,
and connections only to the API and the storage bucket. When you add a service the browser talks to,
such as analytics, add its origin to `contentSecurityPolicy` in `apps/web/vite.config.ts`. It is not
applied by the dev server, so check with `pnpm --filter @my-app/web build` and `preview`.

## What a response can leak

- **Extra columns.** A mapper parses each record with the shared schema, which drops every field the
  schema does not name. A new private column stays private.
- **Error details.** Unexpected errors answer a generic message. See
  [Error handling](/docs/error-handling/).
- **Secrets in logs.** Passwords, tokens, secrets, cookies and authorization headers are redacted,
  and query strings are never logged.

## What is left to you

Checks that depend on your data are yours: whether this person may edit this record. Put them in the
service. Answer `404` rather than `403` when even the record's existence is private.
