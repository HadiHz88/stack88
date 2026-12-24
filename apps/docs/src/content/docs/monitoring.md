---
title: 'Logs, health and API reference'
description: 'Follow one request through the logs, see errors from the browser, tell a load balancer when to wait, and read the API reference.'
section: 'Deployment'
order: 4
---

## Logs

In development the API writes readable, coloured lines. In production it writes one JSON object per
line, which any log service can index. Each request is logged with these fields:

| Field        | Example                                |
| ------------ | -------------------------------------- |
| `requestId`  | `0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11` |
| `method`     | `PATCH`                                |
| `url`        | `/v1/users/me`, without the query      |
| `statusCode` | `200`                                  |
| `durationMs` | `12`                                   |

Write your own with Nest's `Logger`. Pass an object rather than building a sentence, so the values
stay searchable:

```ts
this.logger.log({ message: 'Deleted unused profile images', count });
```

Fields named `password`, `token`, `secret`, `authorization` or `cookie` are redacted.

### Follow one request

Every response carries an `x-request-id` header. The web app shows it on its error page when a
request failed, so someone reporting a problem can send it to you. That id finds the request in the
logs, and the stack trace if the API threw. A proxy that already sends one keeps its id, so the same value works across
services.

## Errors in the browser

The web app sends its errors nowhere until you choose a service. Every crash reaches `window` as an
`error` or `unhandledrejection` event, including those the error page caught, and that is where
error trackers listen. With Sentry, for example, install `@sentry/react` in `apps/web` and start it:

```ts title="apps/web/src/lib/error-tracking.setup.ts"
import * as Sentry from '@sentry/react';

Sentry.init({ dsn: 'https://…' });
```

1. Import the file first in `main.tsx`, so it also sees errors from startup.
2. Add the service's origin to `connect-src` in `vite.config.ts`. Production builds block every
   address that is not listed there.
3. Decide what may leave the browser. A page's address can hold a secret, as
   `/reset-password?token=…` does, so remove query strings before sending, and leave the
   service's options for personal data off.

A failed request that the page handles itself, with a message or a retry, is not reported. Look for
it in the API's logs.

## Health

| Route              | Answers                                                          | Use it for            |
| ------------------ | ---------------------------------------------------------------- | --------------------- |
| `GET /health/live` | `200` while the process runs                                     | restarting a hung one |
| `GET /health`      | `200` when Postgres answers, and Redis if you use it; else `503` | sending it traffic    |

Keep the two apart. A restart does not fix a database that is down, so a restart rule that watches
`/health` would restart every instance for nothing.

A `503` names the service that is down and says only `unreachable`. Host names and driver errors
stay in the logs.

To add a check, write an indicator beside `database.health-indicator.ts` in `api/health/` and list
it in the controller.

## Shutting down

On a deploy the API stops accepting work, answers new requests with `503`, and finishes what it
started, including a [scheduled job](/docs/scheduled-jobs/) that asked for it. Give it a few seconds
before killing it.

## Traces

The API can send request traces and errors to [NestJS Observe](https://observe.nestjs.com). It is off until
both keys are set, and setting only one stops the API at startup:

```sh title="apps/api/.env"
OBSERVE_APP_KEY=
OBSERVE_APP_SECRET=
```

## API reference

`http://localhost:3000/docs` shows every endpoint, its inputs and its answers, and can send
requests. It is generated from the contracts and schemas your routes already use, so there is
nothing to write or to keep up to date. The sign-in routes are included. The OpenAPI document
behind it is at `/docs-json`.

Sign in through the web app in the same browser first, and requests from the page carry your
session.

Both are off in production. Set `API_DOCS=true` to turn them on, if your API is meant to be read by
others.
