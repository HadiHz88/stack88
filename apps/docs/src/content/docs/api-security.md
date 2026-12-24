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

Each client gets 100 requests a minute on each route, then a `429`. The limit is checked before the
session is, so a flood of anonymous requests costs no database reads. Change it where a route needs
something else:

```ts
@Throttle({ default: { limit: 10, ttl: 60_000 } })
```

Sign-in routes have their own limiter, from better-auth, which is on in production. Changing an email
and deleting an account allow five requests a minute, because they check a password or a code.

### Behind a proxy, set `TRUSTED_PROXIES`

A client is an IP address. Behind a load balancer every request comes from the balancer, so without
this setting all your users share one limit. List its addresses or ranges:

```sh title="apps/api/.env"
TRUSTED_PROXIES=10.0.0.0/8
```

The API then reads the real address from `X-Forwarded-For`, but only when a proxy you listed sent
it. A client that writes the header itself is ignored.

### With several instances

The general limit is counted in each process, so two instances allow twice as much. Sign-in limits
are shared once `CACHE_PROVIDER=redis` is set. To share the general one too, give `ThrottlerModule`
a Redis storage.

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
