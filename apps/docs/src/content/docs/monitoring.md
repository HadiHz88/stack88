---
title: 'Logs, health and API reference'
description: 'Follow one request through the logs, tell a load balancer when to wait, and read the API reference.'
section: 'Guides'
order: 27
---

## Logs

In development the API writes readable, coloured lines. In production it writes one JSON object per
line, which any log service can index. Each request that reaches a handler is logged with these
fields:

| Field        | Example                                |
| ------------ | -------------------------------------- |
| `requestId`  | `0b8e8a0e-4f3a-4c1e-9a52-3f0d2b7c9e11` |
| `method`     | `PATCH`                                |
| `url`        | `/v1/users/me`, without the query      |
| `statusCode` | `200`                                  |
| `durationMs` | `12`                                   |

A request turned away earlier, by the rate limit or for having no session, is not in this log.

Write your own with Nest's `Logger`. Pass an object rather than building a sentence, so the values
stay searchable:

```ts
this.logger.log({ message: 'Deleted unused profile images', count });
```

Fields named `password`, `token`, `secret`, `authorization` or `cookie` are redacted.

### Follow one request

Every response carries an `x-request-id` header. When someone reports a problem, that id finds the
line in the logs. A proxy that already sends one keeps its id, so the same value works across
services.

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
