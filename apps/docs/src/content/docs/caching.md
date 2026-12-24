---
title: 'Caching'
description: 'Keep an answer for a while in memory or in Redis, and know when it goes stale.'
section: 'Database'
order: 3
---

The API has a cache ready to use, and none of your data is in it until you put it there. Start
without one. A cached answer is one that may be wrong, so it should earn its place by replacing
something slow.

## Cache an answer

Inject Nest's cache and wrap the slow part. `wrap` returns the stored value, or runs the function and
stores what it returns:

```ts
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class ReportsService {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    @InjectDrizzle() private readonly db: DrizzleDb,
  ) {}

  monthly(ownerId: string): Promise<MonthlyReport> {
    return this.cache.wrap(`reports:monthly:${ownerId}`, () => this.calculate(ownerId), 300_000);
  }
```

The last argument is how long to keep it, in milliseconds. Without it, a value lasts one minute.

- **The key holds everything the answer depends on**, the person included. A key without the owner
  shows one customer another's report.
- **Store plain data.** Redis keeps text, so a `Date` comes back as a string. Cache the mapped
  response rather than the row.

## Keep it honest

When the data changes, remove the value in the same method that writes:

```ts
await this.cache.del(`reports:monthly:${ownerId}`);
```

Keep the lifetime short as well. It limits how long a mistake lasts if you forget one of the places
that write.

Never cache whether someone is allowed to do something, unless you also remove it when that changes.

## Memory or Redis

| `CACHE_PROVIDER` | Where values are              | Right for                    |
| ---------------- | ----------------------------- | ---------------------------- |
| `memory`         | in the API process            | development, or one instance |
| `redis`          | in Redis, shared by instances | more than one instance       |

```sh title="apps/api/.env"
CACHE_PROVIDER=redis
REDIS_URL=redis://localhost:6379
```

Your code is the same with both. With `memory`, each instance has its own copy, so removing a value
in one leaves it in the others.

If Redis stops answering, `wrap` runs your function as if the cache were empty, after a wait of a few
seconds. Sessions depend on Redis more, as the next section explains.

## What Redis changes for sign-in

With `redis`, better-auth keeps sessions there too, and counts sign-in attempts across instances.
Postgres still holds every session, so clearing Redis signs nobody out. A Redis that cannot be reached
is different: a signed-in request looks there first and fails, so watch it as closely as the database.

A cached session carries a copy of the user, which is why code that changes a user has to say so.
[Users and roles](/docs/users-and-roles/#changes-take-effect-at-once) shows how.

## The browser has its own

The web app keeps what it loads in TanStack Query, separately from all this. For a page that feels
slow when you return to it, look [there](/docs/where-state-lives/) first.
