---
title: 'Rate limits'
description: 'How many requests one client may send, how to change it for a route, and the setting a load balancer needs.'
section: 'Security'
order: 2
---

A client that sends too many requests gets a `429` until its minute is over. This protects the
database from a script in a loop, and passwords and codes from being guessed.

## The limits

| Route                                  | Limit for one client | Counted by  |
| -------------------------------------- | -------------------- | ----------- |
| any route of yours                     | 100 a minute         | Nest        |
| reading an uploaded image              | 1,000 a minute       | Nest        |
| changing an email, deleting an account | 5 a minute           | Nest        |
| signing in or up with a password       | 3 every 10 seconds   | better-auth |
| asking for an email code, or using it  | 3 a minute           | better-auth |
| a magic link                           | 5 a minute           | better-auth |
| the second step                        | 3 every 10 seconds   | better-auth |
| health checks                          | none                 |             |

Each route is counted separately. The limit is checked before the session, so a flood of anonymous
requests costs no database reads.

The better-auth limits are on in production only, so you do not meet them while developing.

## Change it for a route

```ts
import { Throttle } from '@nestjs/throttler';

@Throttle({ default: { limit: 10, ttl: 60_000 } })
```

It goes on a handler or on a whole controller, and `ttl` is in milliseconds. `@SkipThrottle()` removes
the limit.

- **Lower it** where a request costs money or effort: sending an invitation, building an export,
  calling a paid service.
- **Raise it** where one page makes many requests, such as a grid of images.

The limit for every other route is in `apps/api/src/app.constants.ts`. For the sign-in routes, add
better-auth's `rateLimit` option to `better-auth.options.ts`.

## Behind a proxy, set `TRUSTED_PROXIES`

A client is an IP address. Behind a load balancer every request comes from the balancer, so without
this setting all your users share one limit. List its addresses or ranges:

```sh title="apps/api/.env"
TRUSTED_PROXIES=10.0.0.0/8
```

The API then reads the real address from `X-Forwarded-For`, but only when a proxy you listed sent
it. A client that writes the header itself is ignored.

If people start seeing `429` on the first day of a launch, check this first.

## With several instances

The general limit is counted in each process, so two instances allow twice as much. Sign-in limits
are shared once `CACHE_PROVIDER=redis` is set. To share the general one too, give `ThrottlerModule`
a Redis storage.

## What it does not stop

People in one office often share an address, so a limit low enough to stop every attack would also stop
them. An attacker with many addresses gets the full limit on each. For that kind of traffic, use the
protection of your host or CDN, in front of the API.
